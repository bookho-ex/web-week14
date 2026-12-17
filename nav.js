const menuToggle = document.querySelector('#menu-toggle');
const siteNav = document.querySelector('#site-nav');

menuToggle.addEventListener('click', function () {
  const isOpen = siteNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
