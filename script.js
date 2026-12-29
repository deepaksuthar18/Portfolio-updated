document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ==========================================
  // 1. THREE.JS INTERACTIVE 3D NEURAL CORE
  // ==========================================
  const canvas3d = document.getElementById('hero-3d-canvas');
  if (canvas3d && !reduceMotion && typeof THREE !== 'undefined') {
    initThreeJsCore(canvas3d);
  }

  function initThreeJsCore(canvas) {
    const parent = canvas.parentElement;
    let width = parent.clientWidth || 400;
    let height = parent.clientHeight || 480;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Cool, restrained palette for the premium dark interface
    const COLOR_TERRACOTTA = 0x7F9EFF;
    const COLOR_CORAL = 0xA78BFA;
    const COLOR_GOLD = 0xCBD7FF;

    // Group for all rotating 3D elements
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Outer Geodesic / Icosahedron Wireframe
    const outerGeo = new THREE.IcosahedronGeometry(2.2, 1);
    const outerMat = new THREE.MeshBasicMaterial({
      color: COLOR_TERRACOTTA,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    coreGroup.add(outerMesh);

    // Inner Glowing Geometric Dodecahedron
    const innerGeo = new THREE.DodecahedronGeometry(1.4, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: COLOR_GOLD,
      wireframe: true,
      transparent: true,
      opacity: 0.55
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    // Floating Vertex Points (Nodes)
    const pointsGeo = new THREE.IcosahedronGeometry(2.2, 1);
    const pointsMat = new THREE.PointsMaterial({
      color: COLOR_CORAL,
      size: 0.08,
      transparent: true,
      opacity: 0.9
    });
    const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
    coreGroup.add(pointsMesh);

    // Orbital Rings
    const ringGeo1 = new THREE.RingGeometry(2.7, 2.73, 64);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: COLOR_TERRACOTTA,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25
    });
    const ringMesh1 = new THREE.Mesh(ringGeo1, ringMat1);
    ringMesh1.rotation.x = Math.PI / 3;
    coreGroup.add(ringMesh1);

    const ringGeo2 = new THREE.RingGeometry(3.0, 3.03, 64);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: COLOR_GOLD,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.2
    });
    const ringMesh2 = new THREE.Mesh(ringGeo2, ringMat2);
    ringMesh2.rotation.y = Math.PI / 4;
    coreGroup.add(ringMesh2);

    // Surrounding Particle Dust
    const particleCount = 120;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      dustPositions[i] = (Math.random() - 0.5) * 8;
      dustPositions[i + 1] = (Math.random() - 0.5) * 8;
      dustPositions[i + 2] = (Math.random() - 0.5) * 8;
    }

    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: COLOR_TERRACOTTA,
      size: 0.04,
      transparent: true,
      opacity: 0.5
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // Mouse Interaction & Dragging State
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let targetRotationX = 0;
    let targetRotationY = 0;
    let mouseX = 0;
    let mouseY = 0;

    canvas.addEventListener('mousedown', (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / width) * 2 - 1;
      mouseY = -(((e.clientY - rect.top) / height) * 2 - 1);

      if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;

        targetRotationY += deltaX * 0.008;
        targetRotationX += deltaY * 0.008;

        previousMousePosition = { x: e.clientX, y: e.clientY };
      }
    });

    // Touch Support for Mobile / Tablets
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (isDragging && e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - previousMousePosition.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.y;

        targetRotationY += deltaX * 0.008;
        targetRotationX += deltaY * 0.008;

        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });

    // Resize Handler
    function onWindowResize() {
      if (!canvas.parentElement) return;
      width = canvas.parentElement.clientWidth || 400;
      height = canvas.parentElement.clientHeight || 480;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }
    window.addEventListener('resize', onWindowResize, { passive: true });

    // Performance Optimization: Pause rendering when offscreen
    let isVisible = true;
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        isVisible = entry.isIntersecting;
      });
    }, { threshold: 0.1 });
    heroObserver.observe(canvas);

    // Animation Loop
    function animateCore() {
      requestAnimationFrame(animateCore);

      if (!isVisible) return;

      // Smooth ambient rotation
      coreGroup.rotation.y += 0.004;
      coreGroup.rotation.x += 0.002;
      dustField.rotation.y -= 0.001;

      // Smooth interpolation toward target drag / mouse movement
      coreGroup.rotation.y += (targetRotationY + mouseX * 0.3 - coreGroup.rotation.y) * 0.05;
      coreGroup.rotation.x += (targetRotationX - mouseY * 0.3 - coreGroup.rotation.x) * 0.05;

      // Counter-rotate inner elements
      innerMesh.rotation.y -= 0.006;
      innerMesh.rotation.z += 0.003;
      ringMesh1.rotation.z += 0.005;
      ringMesh2.rotation.z -= 0.004;

      renderer.render(scene, camera);
    }
    animateCore();
  }

  // ==========================================
  // 2. SCROLL PROGRESS & FIXED GLASS HEADER
  // ==========================================
  const progress = document.getElementById('progressBar');
  const header = document.querySelector('.nav');
  const sections = document.querySelectorAll('main section[id]');
  const links = document.querySelectorAll('.nav-links a');

  function handleScroll() {
    const y = window.scrollY;
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;

    // Update progress bar
    if (progress) {
      progress.style.width = `${totalHeight > 0 ? (y / totalHeight) * 100 : 0}%`;
    }

    // Header compact frosted glass state on scroll
    if (header) {
      header.classList.toggle('compact', y > 40);
    }

    // Active navigation links based on scroll section
    let activeId = 'home';
    sections.forEach(sec => {
      if (y >= sec.offsetTop - 220) {
        activeId = sec.id;
      }
    });

    links.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });
  }

  window.addEventListener('scroll', () => requestAnimationFrame(handleScroll), { passive: true });
  handleScroll();

  // ==========================================
  // 3. INTERSECTION OBSERVER FOR REVEALS
  // ==========================================
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ==========================================
  // 4. MOBILE NAVIGATION DRAWER
  // ==========================================
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.nav-links');

  if (menuButton && menu) {
    const closeMenu = () => {
      menu.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    };

    menuButton.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.classList.toggle('menu-open', isOpen);
    });

    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeMenu();
    }, { passive: true });
  }

  // ==========================================
  // 5. EDITORIAL TYPING CYCLER
  // ==========================================
  const phrases = [
    'Computer Vision',
    'Deep Neural Networks',
    'Natural Language Processing',
    'Transformers & LLMs',
    'Generative AI'
  ];
  const typingEl = document.getElementById('typingText');
  let phraseIdx = 0;

  if (typingEl && !reduceMotion) {
    setInterval(() => {
      phraseIdx = (phraseIdx + 1) % phrases.length;
      typingEl.animate([
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-6px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 450, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });

      setTimeout(() => {
        typingEl.textContent = phrases[phraseIdx];
      }, 200);
    }, 3200);
  }

  // ==========================================
  // 6. ANIMATED NUMERICAL COUNTERS
  // ==========================================
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const isDecimal = !Number.isInteger(end);
      const startTime = performance.now();
      const duration = 1200;

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = easeOut * end;
        el.textContent = (isDecimal ? currentVal.toFixed(2) : Math.floor(currentVal)) + suffix;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = (isDecimal ? end.toFixed(2) : end) + suffix;
        }
      };

      if (reduceMotion) {
        el.textContent = end + suffix;
      } else {
        requestAnimationFrame(step);
      }
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  // ==========================================
  // 7. 3D CARD TILT & MAGNETIC INTERACTIONS
  // ==========================================
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    // Custom Cursor tracking
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    let mx = -100, my = -100, rx = -100, ry = -100;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (dot) dot.style.transform = `translate(${mx - 3}px, ${my - 3}px)`;
    });

    const renderCursor = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (ring) ring.style.transform = `translate(${rx - 16}px, ${ry - 16}px)`;
      requestAnimationFrame(renderCursor);
    };
    renderCursor();

    // Hover feedback on links and buttons
    document.querySelectorAll('a, button, .tilt-card, input, textarea').forEach(el => {
      el.addEventListener('mouseenter', () => ring && ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring && ring.classList.remove('hover'));
    });

    // 3D Perspective Tilt on Cards
    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        card.style.setProperty('--pointer-x', `${(x + 0.5) * 100}%`);
        card.style.setProperty('--pointer-y', `${(y + 0.5) * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${y * -7}deg) rotateY(${x * 7}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.removeProperty('--pointer-x');
        card.style.removeProperty('--pointer-y');
      });
    });

    // Magnetic Button Pull
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    // Spotlight follower
    const spotlight = document.querySelector('.spotlight');
    if (spotlight) {
      window.addEventListener('pointermove', (e) => {
        spotlight.style.left = `${e.clientX}px`;
        spotlight.style.top = `${e.clientY}px`;
      });
    }
  }

  // ==========================================
  // 8. DYNAMIC YEAR
  // ==========================================
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ==========================================
  // 9. EMAILJS CONTACT FORM SUBMISSION
  // ==========================================
  const form = document.getElementById('contactForm');
  if (form) {
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        status.textContent = 'Please fill out all required fields with a valid email.';
        status.style.color = '#C8563C';
        form.reportValidity();
        return;
      }

      if (!window.emailjs) {
        status.textContent = 'The mail service is currently initializing. Please email Deepak directly at deepaksuthar1818@gmail.com.';
        status.style.color = '#C8563C';
        return;
      }

      button.disabled = true;
      button.innerHTML = '<span>Sending…</span> <span class="btn-arrow">↗</span>';
      status.textContent = '';

      try {
        emailjs.init({ publicKey: 'orBPXRmX0IdWsbIBW' });
        await emailjs.sendForm('service_tjauuah', 'template_yoqy0la', form);
        form.reset();
        status.textContent = '✦ Message successfully sent! Thank you for reaching out.';
        status.style.color = '#2E7D32';
      } catch (err) {
        console.error('EmailJS Error:', err);
        status.textContent = 'Could not send right now. Please email directly at deepaksuthar1818@gmail.com.';
        status.style.color = '#C8563C';
      } finally {
        button.disabled = false;
        button.innerHTML = '<span>Send Message</span> <span class="btn-arrow">↗</span>';
      }
    });
  }
});
