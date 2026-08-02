document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = document.getElementById('progressBar');
  const header = document.querySelector('.nav');
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  let previousScroll = 0;

  const updateScroll = () => {
    const y = window.scrollY;
    const height = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${height ? (y / height) * 100 : 0}%`;
    header.classList.toggle('hidden', y > previousScroll && y > 180);
    previousScroll = y;
    let active = 'home';
    sections.forEach(section => { if (y >= section.offsetTop - 180) active = section.id; });
    navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${active}`));
  };
  addEventListener('scroll', () => requestAnimationFrame(updateScroll), { passive: true }); updateScroll();

  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); reveal.unobserve(entry.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

  const menuButton = document.querySelector('.menu-toggle'); const menu = document.querySelector('.nav-links');
  menuButton.addEventListener('click', () => { const open = menu.classList.toggle('open'); menuButton.setAttribute('aria-expanded', open); });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); }));

  const phrases = ['AI-native products', 'useful interfaces', 'thoughtful systems', 'new possibilities'];
  const typeTarget = document.getElementById('typingText'); let phrase = 0;
  if (!reduceMotion) setInterval(() => { phrase = (phrase + 1) % phrases.length; typeTarget.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-5px)'},{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}], {duration:440}); typeTarget.textContent = phrases[phrase]; }, 3000);

  const counterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return; const el = entry.target; const end = Number(el.dataset.count); const suffix = el.dataset.suffix || ''; const start = performance.now();
    const tick = now => { const amount = Math.min((now - start) / 1050, 1); el.textContent = Math.floor((1 - Math.pow(1 - amount, 3)) * end) + suffix; if (amount < 1) requestAnimationFrame(tick); };
    reduceMotion ? el.textContent = end + suffix : requestAnimationFrame(tick); counterObserver.unobserve(el);
  }), {threshold:.6}); document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  if (!reduceMotion && matchMedia('(pointer:fine)').matches) {
    const dot = document.querySelector('.cursor-dot'); const ring = document.querySelector('.cursor-ring'); let mx=0,my=0,rx=0,ry=0;
    addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; dot.style.transform=`translate(${mx}px,${my}px)`; });
    const follow = () => { rx += (mx-rx)*.15; ry += (my-ry)*.15; ring.style.transform=`translate(${rx}px,${ry}px)`; requestAnimationFrame(follow); }; follow();
    document.querySelectorAll('a,button,.tilt-card').forEach(el => { el.addEventListener('mouseenter',()=>ring.classList.add('hover'));el.addEventListener('mouseleave',()=>ring.classList.remove('hover')); });
    document.querySelectorAll('.tilt-card').forEach(card => card.addEventListener('mousemove', e => { const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5; card.style.transform=`perspective(800px) rotateX(${y*-5}deg) rotateY(${x*5}deg) translateY(-5px)`; }));
    document.querySelectorAll('.tilt-card').forEach(card => card.addEventListener('mouseleave',()=>card.style.transform=''));
  }
  document.querySelectorAll('.magnetic').forEach(el => { if (reduceMotion) return; el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.12}px,${(e.clientY-r.top-r.height/2)*.12}px)`}); el.addEventListener('mouseleave',()=>el.style.transform=''); });
  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('contactForm').addEventListener('submit', e => { e.preventDefault(); const status=e.currentTarget.querySelector('.form-status'); if (!e.currentTarget.checkValidity()) { status.textContent='Please complete the required fields.'; e.currentTarget.reportValidity(); return; } status.textContent='Thanks — your message is ready to send. Connect this form to your preferred service.'; e.currentTarget.reset(); });
});
