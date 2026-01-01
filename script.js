// Typed.js Initialization
document.addEventListener('DOMContentLoaded', () => {
  const typed = new Typed('#typed-text', {
    strings: ['see.', 'understand.', 'learn.', 'solve problems.'],
    typeSpeed: 60,
    backSpeed: 40,
    backDelay: 1500,
    loop: true,
    showCursor: true,
    cursorChar: '|',
  });

  // Scroll Animations using Intersection Observer
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Once revealed, we can stop observing if we want it to stay revealed
        observer.unobserve(entry.target); 
      }
    });
  }, observerOptions);

  const revealElements = document.querySelectorAll('.reveal');
  revealElements.forEach(el => observer.observe(el));

  // Active Nav Link Switcher on Scroll
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (pageYOffset >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').includes(current)) {
        link.classList.add('active');
      }
    });
  });

  // Contact Form Handling (Mock)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // Simple feedback
      const btn = contactForm.querySelector('button');
      const originalText = btn.innerText;
      
      btn.innerText = 'Sent!';
      btn.style.background = '#4cd964'; // iOS Success Green
      btn.style.color = '#fff';
      
      setTimeout(() => {
        contactForm.reset();
        btn.innerText = originalText;
        btn.style.background = '';
        btn.style.color = '';
      }, 3000);
    });
  }
  // Mobile Menu Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinksContainer = document.querySelector('.nav-links');

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      navLinksContainer.classList.toggle('active');
      
      // Toggle icon
      const icon = menuToggle.querySelector('i');
      if (navLinksContainer.classList.contains('active')) {
        icon.classList.remove('bx-menu');
        icon.classList.add('bx-x');
      } else {
        icon.classList.remove('bx-x');
        icon.classList.add('bx-menu');
      }
    });

    // Close menu when clicking a link
    navLinksContainer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinksContainer.classList.remove('active');
        const icon = menuToggle.querySelector('i');
        icon.classList.remove('bx-x');
        icon.classList.add('bx-menu');
      });
    });
  }
});

// Modal Logic
function openModal(src) {
  const modal = document.getElementById('imgModal');
  const modalImg = document.getElementById('modalContent');
  modal.style.display = "flex";
  modalImg.src = src;
  document.body.style.overflow = 'hidden'; // Prevent background scroll
}

function closeModal() {
  const modal = document.getElementById('imgModal');
  modal.style.display = "none";
  document.body.style.overflow = 'auto';
}

// Close modal when clicking outside
document.getElementById('imgModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('imgModal')) {
    closeModal();
  }
});


// import { neon } from '@netlify/neon';
// const sql = neon(); // automatically uses env NETLIFY_DATABASE_URL
// const [post] = await sql`SELECT * FROM posts WHERE id = ${postId}`;