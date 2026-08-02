const canvas = document.getElementById('bg-canvas');
if (!canvas) {
  // Canvas not present — skip
} else {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth <= 768;

  if (prefersReducedMotion || isMobile) {
    canvas.style.display = 'none';
  } else {
    const ctx = canvas.getContext('2d');
    let particlesArray;
    let animationId;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    resizeCanvas();

    const mouse = {
      x: null,
      y: null,
      radius: 120,
    };

    window.addEventListener('mousemove', (event) => {
      mouse.x = event.x;
      mouse.y = event.y;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    class Particle {
      constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        // Dynamically match theme text-muted color for particles
        const textMuted = getComputedStyle(document.body).getPropertyValue('--text-muted').trim() || '#8e8e93';
        ctx.fillStyle = textMuted;
        ctx.fill();
      }

      update() {
        if (this.x > canvas.width || this.x < 0) this.directionX = -this.directionX;
        if (this.y > canvas.height || this.y < 0) this.directionY = -this.directionY;

        if (mouse.x != null && mouse.y != null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouse.radius + this.size) {
            if (mouse.x < this.x && this.x < canvas.width - this.size * 10) this.x += 6;
            if (mouse.x > this.x && this.x > this.size * 10) this.x -= 6;
            if (mouse.y < this.y && this.y < canvas.height - this.size * 10) this.y += 6;
            if (mouse.y > this.y && this.y > this.size * 10) this.y -= 6;
          }
        }

        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
      }
    }

    function init() {
      particlesArray = [];
      const density = window.innerWidth <= 1024 ? 12000 : 9000;
      const numberOfParticles = Math.min(
        Math.floor((canvas.height * canvas.width) / density),
        80
      );

      for (let i = 0; i < numberOfParticles; i++) {
        const size = Math.random() * 1.5 + 0.5;
        const x = Math.random() * (canvas.width - size * 4) + size * 2;
        const y = Math.random() * (canvas.height - size * 4) + size * 2;
        const directionX = (Math.random() * 0.3) - 0.15;
        const directionY = (Math.random() * 0.3) - 0.15;
        particlesArray.push(new Particle(x, y, directionX, directionY, size, '#adb5bd'));
      }
    }

    function connect() {
      // Dynamic color tracking based on CSS variable --accent
      const accentColor = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#007aff';
      let r = 0, g = 122, b = 255;
      
      if (accentColor.startsWith('#')) {
        const hex = accentColor.replace('#', '');
        r = parseInt(hex.substring(0, 2), 16);
        g = parseInt(hex.substring(2, 4), 16);
        b = parseInt(hex.substring(4, 6), 16);
      } else if (accentColor.startsWith('rgb')) {
        const parts = accentColor.replace(/[rgba()]/g, '').split(',');
        r = parseInt(parts[0]);
        g = parseInt(parts[1]);
        b = parseInt(parts[2]);
      }

      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a + 1; b < particlesArray.length; b++) {
          const dx = particlesArray[a].x - particlesArray[b].x;
          const dy = particlesArray[a].y - particlesArray[b].y;
          const distance = dx * dx + dy * dy;
          const threshold = (canvas.width / 8) * (canvas.height / 8);

          if (distance < threshold) {
            const opacity = (1 - distance / threshold) * 0.15;
            if (opacity > 0) {
              ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
              ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
              ctx.stroke();
            }
          }
        }
      }
    }

    function animate() {
      // CPU-saving optimization gate
      if (canvas.style.display !== 'none' && getComputedStyle(canvas).display !== 'none') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particlesArray.forEach((p) => p.update());
        connect();
      }
      animationId = requestAnimationFrame(animate);
    }

    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (window.innerWidth <= 768) {
          cancelAnimationFrame(animationId);
          canvas.style.display = 'none';
          return;
        }
        canvas.style.display = 'block';
        resizeCanvas();
        init();
      }, 150);
    });

    init();
    animate();
  }
}
