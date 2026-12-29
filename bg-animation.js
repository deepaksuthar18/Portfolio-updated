const canvas = document.getElementById('bg-canvas');

if (canvas) {
  const ctx = canvas.getContext('2d', { alpha: true });

  if (ctx) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, active: false };
    let width = 0;
    let height = 0;
    let focalLength = 0;
    let pixelRatio = 1;
    let particles = [];
    let edges = [];
    let pulses = [];
    let frameId = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let resizeTimer;

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, width <= 768 ? 1.35 : 1.75);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      focalLength = Math.min(width, height) * 1.28;

      const mobile = width <= 768;
      const count = mobile ? 62 : Math.min(210, Math.max(92, Math.round(width * height / 5600)));
      particles = Array.from({ length: count }, () => {
        const tone = Math.random();
        return {
          x: (Math.random() - 0.5) * width * 1.5,
          y: (Math.random() - 0.5) * height * 1.5,
          z: (Math.random() - 0.5) * focalLength * 0.72,
          vx: (Math.random() - 0.5) * 10,
          vy: (Math.random() - 0.5) * 10,
          radius: 0.55 + Math.random() * 1.1,
          tint: tone > 0.9 ? '115,218,255' : tone > 0.48 ? '138,168,255' : '167,139,250',
          screenX: 0,
          screenY: 0,
          scale: 1
        };
      });

      pulses = Array.from({ length: mobile ? 3 : 6 }, () => ({
        edge: null,
        progress: Math.random(),
        speed: 0.18 + Math.random() * 0.2
      }));
      render(0, 0);
    }

    function projectParticle(particle, rotateX, rotateY) {
      const cosX = Math.cos(rotateX);
      const sinX = Math.sin(rotateX);
      const cosY = Math.cos(rotateY);
      const sinY = Math.sin(rotateY);
      const rotatedX = particle.x * cosY + particle.z * sinY;
      const rotatedZ = -particle.x * sinY + particle.z * cosY;
      const rotatedY = particle.y * cosX - rotatedZ * sinX;
      const depth = particle.y * sinX + rotatedZ * cosX;
      const perspective = focalLength / (focalLength + depth);

      particle.screenX = width * 0.5 + rotatedX * perspective;
      particle.screenY = height * 0.5 + rotatedY * perspective;
      particle.scale = perspective;
    }

    function drawNetwork(deltaTime) {
      ctx.clearRect(0, 0, width, height);
      edges = [];

      const mobile = width <= 768;
      const maxDistance = mobile ? 108 : 142;
      const maxDistanceSquared = maxDistance * maxDistance;
      const maxLinks = mobile ? 2 : 3;
      const connected = new Uint8Array(particles.length);

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        if (a.screenX < -40 || a.screenX > width + 40 || a.screenY < -40 || a.screenY > height + 40) continue;

        for (let j = i + 1; j < particles.length; j++) {
          if (connected[i] >= maxLinks || connected[j] >= maxLinks) continue;
          const b = particles[j];
          if (b.screenX < -40 || b.screenX > width + 40 || b.screenY < -40 || b.screenY > height + 40) continue;

          const dx = a.screenX - b.screenX;
          const dy = a.screenY - b.screenY;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared > maxDistanceSquared) continue;

          const distance = Math.sqrt(distanceSquared);
          const depthAlpha = Math.min(1, (a.scale + b.scale) * 0.5);
          const opacity = (1 - distance / maxDistance) * 0.14 * depthAlpha;
          ctx.beginPath();
          ctx.moveTo(a.screenX, a.screenY);
          ctx.lineTo(b.screenX, b.screenY);
          const lineTint = (i + j) % 13 === 0 ? '115,218,255' : a.tint;
          ctx.strokeStyle = `rgba(${lineTint}, ${opacity})`;
          ctx.lineWidth = 0.55 + depthAlpha * 0.35;
          ctx.stroke();
          connected[i]++;
          connected[j]++;

          if (opacity > 0.018) edges.push({ a: i, b: j, opacity });
        }
      }

      for (const pulse of pulses) {
        pulse.progress += deltaTime * pulse.speed;
        if (pulse.progress >= 1 || !pulse.edge) {
          pulse.progress = 0;
          pulse.edge = edges.length ? edges[Math.floor(Math.random() * edges.length)] : null;
        }
        if (!pulse.edge) continue;

        const start = particles[pulse.edge.a];
        const end = particles[pulse.edge.b];
        const x = start.screenX + (end.screenX - start.screenX) * pulse.progress;
        const y = start.screenY + (end.screenY - start.screenY) * pulse.progress;
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(193, 213, 255, ${Math.min(0.7, pulse.edge.opacity * 7)})`;
        ctx.shadowColor = 'rgba(138, 168, 255, .7)';
        ctx.shadowBlur = 9;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      for (const particle of particles) {
        const depthAlpha = Math.min(1, particle.scale);
        ctx.beginPath();
        ctx.arc(particle.screenX, particle.screenY, particle.radius * particle.scale, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${particle.tint}, ${0.14 + depthAlpha * 0.25})`;
        ctx.shadowColor = `rgba(${particle.tint}, .52)`;
        ctx.shadowBlur = 4 * depthAlpha;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }

    function render(timestamp, deltaTime) {
      elapsed += deltaTime;
      const pointerX = mouse.active ? mouse.targetX / width * 2 - 1 : 0;
      const pointerY = mouse.active ? mouse.targetY / height * 2 - 1 : 0;
      const rotateX = pointerY * 0.17;
      const rotateY = pointerX * 0.2 + elapsed * 0.018;

      mouse.x += ((mouse.active ? mouse.targetX : width * 0.5) - mouse.x) * Math.min(1, deltaTime * 2.5);
      mouse.y += ((mouse.active ? mouse.targetY : height * 0.5) - mouse.y) * Math.min(1, deltaTime * 2.5);

      if (!prefersReducedMotion) {
        const boundaryX = width * 0.82;
        const boundaryY = height * 0.82;
        const boundaryZ = focalLength * 0.36;

        for (const particle of particles) {
          projectParticle(particle, rotateX, rotateY);
          if (mouse.active) {
            const dx = particle.screenX - mouse.x;
            const dy = particle.screenY - mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance > 0 && distance < 170) {
              const force = (1 - distance / 170) * 16;
              particle.vx += (dx / distance) * force * deltaTime;
              particle.vy += (dy / distance) * force * deltaTime;
            }
          }

          particle.vx *= 0.995;
          particle.vy *= 0.995;
          particle.x += particle.vx * deltaTime;
          particle.y += particle.vy * deltaTime;
          particle.z += Math.sin(elapsed * 0.22 + particle.radius * 8) * deltaTime * 7;

          if (particle.x > boundaryX) particle.x = -boundaryX;
          else if (particle.x < -boundaryX) particle.x = boundaryX;
          if (particle.y > boundaryY) particle.y = -boundaryY;
          else if (particle.y < -boundaryY) particle.y = boundaryY;
          if (particle.z > boundaryZ) particle.z = -boundaryZ;
          else if (particle.z < -boundaryZ) particle.z = boundaryZ;
        }
      }

      for (const particle of particles) projectParticle(particle, rotateX, rotateY);
      drawNetwork(deltaTime);
    }

    function animate(timestamp) {
      if (document.hidden) return;
      const mobile = width <= 768;
      const minimumFrameTime = mobile ? 1000 / 30 : 0;
      if (timestamp - lastFrame >= minimumFrameTime) {
        const deltaTime = Math.min((timestamp - (lastFrame || timestamp)) / 1000, 0.04);
        lastFrame = timestamp;
        render(timestamp, deltaTime);
      }
      frameId = requestAnimationFrame(animate);
    }

    function startAnimation() {
      cancelAnimationFrame(frameId);
      if (prefersReducedMotion) {
        render(0, 0);
        return;
      }
      lastFrame = 0;
      frameId = requestAnimationFrame(animate);
    }

    window.addEventListener('pointermove', (event) => {
      mouse.active = true;
      mouse.targetX = event.clientX;
      mouse.targetY = event.clientY;
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      mouse.active = false;
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(frameId);
      } else {
        startAnimation();
      }
    });

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeCanvas();
        startAnimation();
      }, 120);
    }, { passive: true });

    resizeCanvas();
    startAnimation();
  }
}
