/* Portfolio motion — no libraries required */

if (window.lucide?.createIcons) window.lucide.createIcons();

/* Progressive Three.js hero artwork */
const heroSceneHost = document.getElementById('hero-three-scene');
if (heroSceneHost && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
  const sceneUrl = 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';
  import(sceneUrl).then((THREE) => {
    if (!heroSceneHost.isConnected) return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      heroSceneHost.classList.add('scene-fallback');
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 40);
    camera.position.z = 6;
    const artwork = new THREE.Group();
    artwork.position.set(1.9, .05, 0);
    scene.add(artwork);

    const coreGeometry = new THREE.IcosahedronGeometry(1.12, 2);
    const coreMaterial = new THREE.MeshBasicMaterial({ color: 0xff5b01, wireframe: true, transparent: true, opacity: .18, depthWrite: false });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    artwork.add(core);

    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xff5b01, transparent: true, opacity: .2, depthWrite: false });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.58, .006, 2, 144), ringMaterial);
    ringA.rotation.set(.86, .3, -.24);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.82, .004, 2, 144), ringMaterial.clone());
    ringB.rotation.set(1.25, -.5, .55);
    artwork.add(ringA, ringB);

    const pointPositions = [];
    const pointCount = 110;
    for (let index = 0; index < pointCount; index++) {
      const y = 1 - (index / (pointCount - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const angle = Math.PI * (3 - Math.sqrt(5)) * index;
      pointPositions.push(Math.cos(angle) * radius * 1.35, y * 1.35, Math.sin(angle) * radius * 1.35);
    }
    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(pointPositions, 3));
    const pointsMaterial = new THREE.PointsMaterial({ color: 0xff5b01, size: .022, transparent: true, opacity: .48, depthWrite: false, sizeAttenuation: true });
    const points = new THREE.Points(pointsGeometry, pointsMaterial);
    artwork.add(points);

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.setAttribute('role', 'presentation');
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    heroSceneHost.appendChild(renderer.domElement);
    heroSceneHost.classList.add('is-ready');

    const resize = () => {
      const width = heroSceneHost.clientWidth;
      const height = heroSceneHost.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(heroSceneHost);
    if (!resizeObserver) window.addEventListener('resize', resize, { passive: true });
    resize();

    let pointerX = 0;
    let pointerY = 0;
    let visible = false;
    let frameId = 0;
    const onPointerMove = (event) => {
      pointerX = (event.clientX / window.innerWidth - .5) * 2;
      pointerY = (event.clientY / window.innerHeight - .5) * 2;
    };
    const animate = (time) => {
      if (!visible || document.hidden) { frameId = 0; return; }
      const seconds = time * .001;
      artwork.rotation.y = seconds * .12 + pointerX * .09;
      artwork.rotation.x = Math.sin(seconds * .18) * .09 - pointerY * .055;
      ringA.rotation.z += .0007;
      ringB.rotation.y += .0005;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    const syncAnimation = () => {
      if (visible && !document.hidden && !frameId) frameId = requestAnimationFrame(animate);
      else if ((!visible || document.hidden) && frameId) { cancelAnimationFrame(frameId); frameId = 0; }
    };
    const visibilityObserver = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          syncAnimation();
        }, { threshold: 0 })
      : null;
    visibilityObserver?.observe(heroSceneHost);
    if (!visibilityObserver) visible = true;
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', syncAnimation);
    syncAnimation();
    const onPageHide = () => {
      cancelAnimationFrame(frameId);
      visibilityObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', syncAnimation);
      coreGeometry.dispose();
      coreMaterial.dispose();
      ringA.geometry.dispose();
      ringB.geometry.dispose();
      ringMaterial.dispose();
      ringB.material.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      renderer.dispose();
    };
    window.addEventListener('pagehide', onPageHide, { once: true });
    renderer.domElement.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      visible = false;
      syncAnimation();
      heroSceneHost.classList.remove('is-ready');
      heroSceneHost.classList.add('scene-fallback');
    }, { once: true });
  }).catch(() => {
    heroSceneHost?.classList.remove('is-ready');
    heroSceneHost?.classList.add('scene-fallback');
  });
}

const revealTargets = document.querySelectorAll(
  '.section-label, .about-grid, .section-heading, .skill-card, .project, .process-grid > div, .contact > *'
);

revealTargets.forEach((el, index) => {
  el.classList.add('reveal');
  el.style.transitionDelay = `${Math.min(index * 45, 220)}ms`;
});

const observer = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealTargets.forEach(el => observer.observe(el));

/* Subtle portrait parallax */
const visual = document.querySelector('.hero-visual');
if (visual && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - .5);
    const y = (e.clientY / window.innerHeight - .5);
    visual.style.transform = `translate3d(${x * 8}px, ${y * 8}px, 0)`;
  }, { passive: true });
}

/* Mouse-follow tilt on the portrait */
const portrait = document.querySelector('.portrait-frame');
if (portrait && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  portrait.addEventListener('mousemove', (e) => {
    const rect = portrait.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 5;
    const ry = (px - 0.5) * 5;
    portrait.style.transform = `scale(1.015) perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  portrait.addEventListener('mouseleave', () => {
    portrait.style.transform = '';
  });
}

/* Header shadow */
const header = document.querySelector('.site-header');
window.addEventListener('scroll', () => {
  if (!header) return;
  header.style.boxShadow = window.scrollY > 20
    ? '0 8px 30px rgba(0,0,0,.06)'
    : 'none';
}, { passive: true });

/* Smooth anchor scrolling */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* Lightweight draggable tech stack physics */
const stackBoard = document.getElementById('tech-stack-board');
if (stackBoard) {
  const stackBadges = Array.from(stackBoard.querySelectorAll('.stack-badge'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    stackBoard.classList.add('is-static');
  } else {
    stackBoard.classList.add('is-physics');
    const states = stackBadges.map((element, index) => {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      const state = {
        element, width, height,
        x: 18 + ((index * 137) % Math.max(1, stackBoard.clientWidth - width - 36)),
        y: -height - (index * 43),
        vx: 0, vy: 0, angle: (index % 5 - 2) * .035, spin: 0,
        dragging: false, pointerId: null, offsetX: 0, offsetY: 0,
        lastX: 0, lastY: 0, lastTime: 0
      };
      element.style.transform = `translate3d(${state.x}px,${state.y}px,0) rotate(${state.angle}rad)`;

      element.addEventListener('pointerdown', (event) => {
        state.dragging = true;
        state.pointerId = event.pointerId;
        state.element.classList.add('is-dragging');
        const rect = stackBoard.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        state.offsetX = px - state.x;
        state.offsetY = py - state.y;
        state.lastX = px;
        state.lastY = py;
        state.lastTime = performance.now();
        state.vx = 0;
        state.vy = 0;
        element.setPointerCapture(event.pointerId);
      });

      element.addEventListener('pointermove', (event) => {
        if (!state.dragging || event.pointerId !== state.pointerId) return;
        const rect = stackBoard.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        const now = performance.now();
        const elapsed = Math.max(8, now - state.lastTime);
        state.x = Math.max(0, Math.min(stackBoard.clientWidth - width, px - state.offsetX));
        state.y = Math.max(0, Math.min(stackBoard.clientHeight - height, py - state.offsetY));
        state.vx = Math.max(-18, Math.min(18, (px - state.lastX) / elapsed * 16));
        state.vy = Math.max(-18, Math.min(18, (py - state.lastY) / elapsed * 16));
        state.spin = Math.max(-.12, Math.min(.12, state.vx * .006));
        state.lastX = px;
        state.lastY = py;
        state.lastTime = now;
      });

      const release = (event) => {
        if (!state.dragging || (event && event.pointerId !== state.pointerId)) return;
        state.dragging = false;
        state.pointerId = null;
        state.element.classList.remove('is-dragging');
      };
      element.addEventListener('pointerup', release);
      element.addEventListener('pointercancel', release);
      element.addEventListener('keydown', (event) => {
        const impulses = { ArrowLeft: [-7, -2], ArrowRight: [7, -2], ArrowUp: [0, -9], ArrowDown: [0, 6] };
        const impulse = impulses[event.key];
        if (!impulse) return;
        event.preventDefault();
        state.vx += impulse[0];
        state.vy += impulse[1];
        state.spin += impulse[0] * .003;
      });
      return state;
    });

    let previousFrame = 0;
    const tick = (time) => {
      const frame = Math.min(2, previousFrame ? (time - previousFrame) / 16.67 : 1);
      previousFrame = time;
      const width = stackBoard.clientWidth;
      const height = stackBoard.clientHeight;

      states.forEach((item) => {
        if (item.dragging) return;
        item.vy += .34 * frame;
        item.x += item.vx * frame;
        item.y += item.vy * frame;
        item.angle += item.spin * frame;
        item.vx *= Math.pow(.992, frame);
        item.vy *= Math.pow(.998, frame);
        item.spin *= Math.pow(.992, frame);

        if (item.x < 0) { item.x = 0; item.vx = Math.abs(item.vx) * .68; }
        if (item.x + item.width > width) { item.x = width - item.width; item.vx = -Math.abs(item.vx) * .68; }
        if (item.y < 0) { item.y = 0; item.vy = Math.abs(item.vy) * .55; }
        if (item.y + item.height > height) {
          item.y = height - item.height;
          item.vy = -Math.abs(item.vy) * .58;
          item.vx *= .94;
          if (Math.abs(item.vy) < .7) item.vy = 0;
        }
      });

      for (let a = 0; a < states.length; a++) {
        const first = states[a];
        for (let b = a + 1; b < states.length; b++) {
          const second = states[b];
          if (first.dragging || second.dragging) continue;
          const dx = (second.x + second.width / 2) - (first.x + first.width / 2);
          const dy = (second.y + second.height / 2) - (first.y + first.height / 2);
          const overlapX = (first.width + second.width) / 2 - Math.abs(dx);
          const overlapY = (first.height + second.height) / 2 - Math.abs(dy);
          if (overlapX <= 0 || overlapY <= 0) continue;
          const useX = overlapX < overlapY;
          const normal = useX ? Math.sign(dx || 1) : Math.sign(dy || 1);
          const separation = useX ? overlapX : overlapY;
          const firstMass = first.width * first.height;
          const secondMass = second.width * second.height;
          const totalMass = firstMass + secondMass;
          if (useX) {
            first.x -= normal * separation * secondMass / totalMass;
            second.x += normal * separation * firstMass / totalMass;
          } else {
            first.y -= normal * separation * secondMass / totalMass;
            second.y += normal * separation * firstMass / totalMass;
          }
          const relative = useX ? second.vx - first.vx : second.vy - first.vy;
          if (relative * normal < 0) {
            const impulse = -(1.35 * relative) / (1 / firstMass + 1 / secondMass);
            if (useX) { first.vx -= impulse / firstMass * normal; second.vx += impulse / secondMass * normal; }
            else { first.vy -= impulse / firstMass * normal; second.vy += impulse / secondMass * normal; }
          }
        }
      }

      states.forEach((item) => {
        item.x = Math.max(0, Math.min(width - item.width, item.x));
        item.y = Math.max(0, Math.min(height - item.height, item.y));
        item.element.style.transform = `translate3d(${item.x}px,${item.y}px,0) rotate(${item.angle}rad)`;
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

/* Accessible project category tabs */
const projectTabs = Array.from(document.querySelectorAll('.project-tab[role="tab"]'));
projectTabs.forEach((tab, index) => {
  const activateTab = (focus = false) => {
    projectTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
    if (focus) tab.focus();
  };

  tab.addEventListener('click', () => activateTab());
  tab.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      projectTabs[(index + direction + projectTabs.length) % projectTabs.length]?.click();
      projectTabs[(index + direction + projectTabs.length) % projectTabs.length]?.focus();
    }
  });
});

/* Reusable, data-driven project detail pages */
const detailRoot = document.getElementById('project-detail');
if (detailRoot) {
  const projectData = [
    {
      id: 'ride-delivery', title: 'RydeX Ride Hailing Platform', index: '01 / 03', category: 'PERSONAL PROJECT · MOBILE · WEB · LOGISTICS',
      value: 'Connect passengers, drivers, and operations across ride booking and delivery workflows.',
      platforms: ['Passenger App', 'Driver App', 'Web App', 'Admin Portal', 'Backend API'],
      image: 'assets/project_thumbnails/ride_hailing_app.png', imageAlt: 'RydeX passenger, driver, and administration product preview', logo: 'assets/logo/rydex_logo.png',
      problem: 'Passengers, drivers, and operations teams need a clear way to move a booking from request through active trip and completion.',
      solution: 'A connected product ecosystem for ride booking, driver workflows, operational views, and the services that link them.',
      role: 'Developer + Technical Coordinator', timeline: 'Not supplied', responsibilities: ['Application flows', 'Integrations', 'Quality assurance', 'Delivery coordination'],
      stack: ['React Native', 'Laravel', 'MySQL', 'REST APIs', 'Maps / APIs'],
      links: { liveDemo: '', repository: '', documentation: '' },
      modules: [
        { id: 'passenger', name: 'Passenger App', type: 'MOBILE APP', features: [
          { title: 'Request a ride', points: ['Set pickup and destination details.', 'Review the request before confirming.', 'Show clear next steps if a location is missing or unavailable.'], visual: 'mobile', caption: 'Passenger and booking ecosystem preview.' },
          { title: 'Follow an active trip', points: ['Keep driver and trip details visible after confirmation.', 'Show trip progress and status changes in one place.', 'Make the current trip state easy to understand at a glance.'], visual: 'mobile', caption: 'Ride status and passenger flow preview.' }
        ]},
        { id: 'driver', name: 'Driver App', type: 'MOBILE APP', features: [
          { title: 'Manage availability and requests', points: ['Give drivers a clear availability state.', 'Present new work with the details needed to respond.', 'Keep accepted and declined requests distinct.'], visual: 'mobile', caption: 'Driver-side workflow preview.' },
          { title: 'Complete a trip workflow', points: ['Keep pickup, destination, and trip status together.', 'Support clear transitions between trip stages.', 'Make interrupted or changed trips visible for follow-up.'], visual: 'mobile', caption: 'Driver trip workflow preview.' }
        ]},
        { id: 'web', name: 'Web App', type: 'WEB APP', features: [
          { title: 'Coordinate ride and delivery requests', points: ['Bring booking details into a web workflow.', 'Keep request status easy to review.', 'Provide a clear path to resolve incomplete request information.'], visual: 'browser', caption: 'Web operations and booking preview.' },
          { title: 'Review service activity', points: ['Surface current and recently completed work.', 'Keep customer and service details together.', 'Support consistent review across ride and delivery flows.'], visual: 'browser', caption: 'Service activity preview.' }
        ]},
        { id: 'admin', name: 'Admin Portal', type: 'ADMIN PORTAL', features: [
          { title: 'Oversee users and service operations', points: ['Provide an administration entry point for operational teams.', 'Organize key user and service records.', 'Make exceptions easier to identify and follow up.'], visual: 'browser', caption: 'Administration portal preview.' },
          { title: 'Review operational status', points: ['Bring activity from multiple product surfaces into an admin view.', 'Keep status and ownership visible.', 'Support routine quality and operations checks.'], visual: 'browser', caption: 'Operational overview preview.' }
        ]},
        { id: 'backend', name: 'Backend API', type: 'BACKEND', features: [
          { title: 'Connect the product surfaces', points: ['Expose shared services to mobile, web, and admin clients.', 'Keep booking and trip data consistent between surfaces.', 'Return actionable validation feedback for incomplete requests.'], visual: 'diagram', caption: 'Illustrative service map: apps → API → data and maps.' },
          { title: 'Handle service state changes', points: ['Coordinate updates as a request moves through its lifecycle.', 'Keep clients aligned with the latest status.', 'Make failed or delayed updates recoverable.'], visual: 'diagram', caption: 'Illustrative request and status flow.' }
        ]}
      ],
      highlights: [
        { title: 'Multi-role product model', text: 'Separate passenger, driver, web, and admin surfaces around their core tasks.' },
        { title: 'Consistent workflow state', text: 'Treat booking and trip status as shared product information across modules.' },
        { title: 'Quality at handoffs', text: 'Validate required inputs and make status changes clear at each transition.' }
      ]
    },
    {
      id: 'pait-kaar', title: 'Pait-Kaar Streaming Platform', index: '02 / 03', category: 'PERSONAL PROJECT · WEB · MOBILE · STREAMING',
      value: 'Pair a viewer-facing movie experience with tools for managing a streaming catalog.',
      platforms: ['Viewer App', 'Admin Portal'],
      image: 'assets/project_thumbnails/movie_steaming_app.png', imageAlt: 'Pait-Kaar viewer app and administration portal preview', logo: 'assets/logo/paitkaar-logo.png',
      problem: 'A streaming service needs a simple viewer experience and an organized way to maintain its movie and series catalog.',
      solution: 'A viewer app and administration portal for browsing streaming content and managing catalog operations.',
      role: 'App Developer', timeline: 'Not supplied', responsibilities: ['Application development', 'Product workflows', 'Quality checks'],
      stack: [], links: { liveDemo: '', repository: '', documentation: '' },
      modules: [
        { id: 'viewer', name: 'Viewer App', type: 'MOBILE APP', features: [
          { title: 'Browse the streaming catalog', points: ['Present movies and series in a viewer-friendly layout.', 'Make titles and available content easy to scan.', 'Keep the path from discovery to a selected title clear.'], visual: 'mobile', caption: 'Viewer app and streaming experience preview.' },
          { title: 'Continue watching', points: ['Keep a viewer’s current entertainment easy to find.', 'Bring series and movie content into one viewing surface.', 'Make it clear when there is no active watch item.'], visual: 'mobile', caption: 'Viewer home and continue-watching preview.' }
        ]},
        { id: 'admin', name: 'Admin Portal', type: 'ADMIN PORTAL', features: [
          { title: 'Manage movies and series', points: ['Organize catalog items for the viewer experience.', 'Keep movies and episodic content distinguishable.', 'Make content updates visible in the administration workflow.'], visual: 'browser', caption: 'Pait-Kaar admin portal preview.' },
          { title: 'Review platform activity', points: ['Bring viewer and library summaries into an admin dashboard.', 'Support routine catalog and account management.', 'Keep common administration tasks in a single portal.'], visual: 'browser', caption: 'Admin dashboard and catalog preview.' }
        ]}
      ],
      highlights: [
        { title: 'Two product surfaces', text: 'Keep viewer tasks and administration tasks clear in their respective interfaces.' },
        { title: 'Catalog consistency', text: 'Organize movie and series information so it can be maintained and browsed.' },
        { title: 'Placeholder edge cases', text: 'Consider empty catalogs, unavailable titles, and account states in the final flows.' }
      ]
    },
    {
      id: 'sagar-messenger', title: 'Sagar Messenger', index: '03 / 03', category: 'PERSONAL PROJECT · MOBILE · MESSAGING',
      value: 'Bring direct chats, groups, channels, stories, and account controls into one messenger.',
      platforms: ['Mobile App', 'Backend API'],
      image: 'assets/project_thumbnails/chat_app.png', imageAlt: 'Sagar Messenger chat list, channels, and profile preview', logo: 'assets/logo/sagar_logo.png',
      problem: 'People need a clear place to move between individual chats, group conversations, channels, and account settings.',
      solution: 'A messaging app that brings conversation types and profile controls into one mobile experience.',
      role: 'App Developer', timeline: 'Not supplied', responsibilities: ['Mobile app development', 'Messaging workflows', 'Quality checks'],
      stack: [], links: { liveDemo: '', repository: '', documentation: '' },
      modules: [
        { id: 'mobile', name: 'Mobile App', type: 'MOBILE APP', features: [
          { title: 'Move between conversations', points: ['Separate chats, groups, and channels in the navigation.', 'Keep recent conversations easy to scan.', 'Make the active conversation type clear.'], visual: 'mobile', caption: 'Sagar Messenger chat and channel preview.' },
          { title: 'Manage a profile', points: ['Give users a home for profile details and preferences.', 'Make account and privacy options easy to locate.', 'Keep profile updates distinct from conversations.'], visual: 'mobile', caption: 'Sagar Messenger profile settings preview.' }
        ]},
        { id: 'backend', name: 'Backend API', type: 'BACKEND', features: [
          { title: 'Support conversation types', points: ['Represent direct, group, and channel conversations.', 'Keep membership and conversation context clear.', 'Return useful states when a conversation is unavailable.'], visual: 'diagram', caption: 'Illustrative messaging service map.' },
          { title: 'Keep account state consistent', points: ['Connect profile and privacy preferences with the app.', 'Handle updates and session state deliberately.', 'Provide recoverable feedback for failed requests.'], visual: 'diagram', caption: 'Illustrative account and messaging flow.' }
        ]}
      ],
      highlights: [
        { title: 'Conversation navigation', text: 'Make chats, groups, and channels distinct without fragmenting the app.' },
        { title: 'Account and privacy', text: 'Keep profile and privacy controls discoverable from the main product.' },
        { title: 'Placeholder reliability cases', text: 'Plan for empty states, failed sends, and membership changes.' }
      ]
    }
  ];

  const projectIndex = projectData.findIndex((project) => project.id === new URLSearchParams(window.location.search).get('project'));
  const project = projectData[projectIndex];
  const setText = (id, value) => { const target = document.getElementById(id); if (target) target.textContent = value; };
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  if (project) {
    document.title = `${project.title} — Waillian Chit`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = `${project.title}: project overview, modules, features, and engineering highlights by Waillian Chit.`;
    setText('detail-index', project.index);
    setText('detail-category', project.category);
    setText('detail-title', project.title);
    setText('detail-summary', project.value);
    setText('detail-problem', project.problem);
    setText('detail-solution', project.solution);
    setText('detail-role', project.role);
    setText('detail-timeline', project.timeline);
    setText('detail-image-caption', `${project.title} · Product ecosystem preview`);

    const thumbnail = document.getElementById('detail-thumbnail');
    thumbnail.src = project.image;
    thumbnail.alt = project.imageAlt;
    const logo = document.getElementById('detail-logo');
    logo.src = project.logo;
    logo.alt = `${project.title} logo`;

    const platforms = document.getElementById('detail-platforms');
    project.platforms.forEach((label) => platforms.appendChild(make('span', 'pd-badge', label)));

    const actions = document.getElementById('detail-actions');
    const actionLinks = [
      ['liveDemo', 'Live Demo', 'external-link'],
      ['repository', 'GitHub Repo', 'github'],
      ['documentation', 'Documentation', 'book-open']
    ];
    actionLinks.forEach(([key, label, icon]) => {
      const href = project.links[key];
      if (!href) return;
      const link = make('a', 'pd-action-link', label);
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `${label} for ${project.title}`);
      link.dataset.icon = icon;
      actions.appendChild(link);
    });
    const contact = make('a', 'pd-action-link pd-action-primary', 'Ask about this project ↗');
    contact.href = `mailto:waillianchit.dev@gmail.com?subject=${encodeURIComponent(`Question about ${project.title}`)}`;
    actions.appendChild(contact);

    const responsibilities = document.getElementById('detail-responsibilities');
    project.responsibilities.forEach((responsibility) => responsibilities.appendChild(make('span', 'pd-responsibility', responsibility)));
    const stack = document.getElementById('detail-stack');
    (project.stack.length ? project.stack : ['Stack details not supplied']).forEach((item) => {
      stack.appendChild(make('span', project.stack.length ? '' : 'pd-stack-pending', item));
    });

    const tabList = document.getElementById('project-modules');
    const featureList = document.getElementById('project-features');
    const featureCount = document.getElementById('feature-count');
    const renderFeatures = (moduleId = 'all') => {
      const modules = moduleId === 'all' ? project.modules : project.modules.filter((module) => module.id === moduleId);
      featureList.replaceChildren();
      const rows = modules.flatMap((module) => module.features.map((feature) => ({ module, feature })));
      featureCount.textContent = `${rows.length} FEATURE${rows.length === 1 ? '' : 'S'} · ${moduleId === 'all' ? 'ALL MODULES' : modules[0]?.name.toUpperCase() || ''}`;
      rows.forEach(({ module, feature }, index) => {
        const row = make('article', `pd-feature-row${index % 2 ? ' pd-feature-reverse' : ''}`);
        const copy = make('div', 'pd-feature-copy');
        copy.appendChild(make('p', 'pd-feature-module', module.type));
        copy.appendChild(make('h3', '', feature.title));
        const list = make('ul', 'pd-feature-points');
        feature.points.forEach((point) => list.appendChild(make('li', '', point)));
        copy.appendChild(list);

        const visual = make('figure', `pd-feature-visual pd-visual-${feature.visual}`);
        let visualContent;
        if (feature.visual === 'diagram') {
          visualContent = make('div', 'pd-system-diagram');
          visualContent.append(
            make('span', 'pd-diagram-node', 'APP'),
            make('span', 'pd-diagram-arrow', '→'),
            make('span', 'pd-diagram-node pd-diagram-core', 'API'),
            make('span', 'pd-diagram-arrow', '→'),
            make('span', 'pd-diagram-node', 'DATA')
          );
        } else {
          const frame = make('div', `pd-device-frame pd-device-${feature.visual}`);
          if (feature.visual === 'browser') frame.appendChild(make('div', 'pd-browser-bar', '•••　 preview.local'));
          const button = make('button', 'pd-visual-zoom');
          button.type = 'button';
          button.setAttribute('aria-label', `Open larger image: ${feature.caption}`);
          button.dataset.lightbox = project.image;
          button.dataset.caption = feature.caption;
          const image = document.createElement('img');
          image.src = project.image;
          image.alt = feature.caption;
          image.loading = 'lazy';
          image.decoding = 'async';
          button.appendChild(image);
          button.appendChild(make('span', 'pd-zoom-hint', 'Click to enlarge'));
          frame.appendChild(button);
          visualContent = frame;
        }
        visual.appendChild(visualContent);
        visual.appendChild(make('figcaption', '', feature.caption));
        row.append(copy, visual);
        featureList.appendChild(row);
      });
    };

    const setActiveTab = (activeTab, focus = false) => {
      Array.from(tabList.querySelectorAll('[role="tab"]')).forEach((tab) => {
        const isActive = tab === activeTab;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.tabIndex = isActive ? 0 : -1;
      });
      featureList.classList.add('is-changing');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.setTimeout(() => {
        renderFeatures(activeTab.dataset.module);
        featureList.classList.remove('is-changing');
      }, reduce ? 0 : 140);
      if (focus) activeTab.focus();
    };

    const allTab = make('button', 'pd-module-tab is-active', 'All');
    allTab.type = 'button'; allTab.role = 'tab'; allTab.id = 'module-tab-all'; allTab.dataset.module = 'all';
    allTab.setAttribute('aria-selected', 'true'); allTab.setAttribute('aria-controls', 'project-features'); allTab.tabIndex = 0;
    tabList.appendChild(allTab);
    project.modules.forEach((module) => {
      const tab = make('button', 'pd-module-tab', module.name);
      tab.type = 'button'; tab.role = 'tab'; tab.id = `module-tab-${module.id}`; tab.dataset.module = module.id;
      tab.setAttribute('aria-selected', 'false'); tab.setAttribute('aria-controls', 'project-features'); tab.tabIndex = -1;
      tabList.appendChild(tab);
    });
    tabList.addEventListener('click', (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) setActiveTab(tab);
    });
    tabList.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
      const current = tabs.indexOf(document.activeElement);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault();
      setActiveTab(tabs[next], true);
    });
    renderFeatures();

    const highlights = document.getElementById('engineering-highlights');
    project.highlights.forEach((highlight, index) => {
      const card = make('article', 'pd-highlight-card');
      card.append(make('span', 'pd-highlight-index', `0${index + 1}`), make('h3', '', highlight.title), make('p', '', highlight.text));
      highlights.appendChild(card);
    });

    const previous = projectData[(projectIndex - 1 + projectData.length) % projectData.length];
    const next = projectData[(projectIndex + 1) % projectData.length];
    document.getElementById('previous-project').href = `project-details.html?project=${previous.id}`;
    document.getElementById('previous-project-title').textContent = previous.title;
    document.getElementById('next-project').href = `project-details.html?project=${next.id}`;
    document.getElementById('next-project-title').textContent = next.title;

    const lightbox = document.getElementById('project-lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');
    featureList.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-lightbox]');
      if (!trigger) return;
      lightboxImage.src = trigger.dataset.lightbox;
      lightboxImage.alt = trigger.dataset.caption;
      lightboxCaption.textContent = trigger.dataset.caption;
      lightbox.showModal();
    });
    document.querySelector('.pd-lightbox-close').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox) lightbox.close(); });
  } else {
    detailRoot.querySelectorAll('.pd-hero,.pd-overview,.pd-feature-section,.pd-engineering,.pd-project-nav').forEach((section) => { section.hidden = true; });
    document.getElementById('detail-not-found').hidden = false;
  }
}

/* Pointer-proximity headline weight effect */
const headlineChars = [];
document.querySelectorAll('h1, h2').forEach((heading) => {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach((textNode) => {
    if (!textNode.textContent.trim()) return;
    const fragment = document.createDocumentFragment();
    Array.from(textNode.textContent).forEach((character) => {
      if (/\s/.test(character)) {
        fragment.appendChild(document.createTextNode(character));
      } else {
        const span = document.createElement('span');
        span.className = 'headline-char';
        span.textContent = character;
        fragment.appendChild(span);
        headlineChars.push(span);
      }
    });
    textNode.parentNode.replaceChild(fragment, textNode);
  });
});

if (headlineChars.length && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let pointerX = -10000;
  let pointerY = -10000;
  let hoverFrame = 0;
  const updateHeadlineHover = () => {
    hoverFrame = 0;
    headlineChars.forEach((character) => {
      const rect = character.getBoundingClientRect();
      const near = Math.hypot(pointerX - (rect.left + rect.width / 2), pointerY - (rect.top + rect.height / 2)) < 115;
      character.classList.toggle('is-near', near);
    });
  };
  const scheduleHeadlineHover = () => {
    if (!hoverFrame) hoverFrame = requestAnimationFrame(updateHeadlineHover);
  };
  window.addEventListener('pointermove', (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    scheduleHeadlineHover();
  }, { passive: true });
  window.addEventListener('pointerleave', () => {
    pointerX = -10000;
    pointerY = -10000;
    scheduleHeadlineHover();
  });
  window.addEventListener('scroll', scheduleHeadlineHover, { passive: true });
}
