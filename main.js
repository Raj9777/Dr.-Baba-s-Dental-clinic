/**
 * Floss n Gloss Dental Clinic - Main UI Interactions
 * Handles sticky navigation, mobile menu, testimonial carousel, and contact handlers.
 */

document.addEventListener('DOMContentLoaded', () => {
  setupStickyHeader();
  setupMobileNav();
  setupReviewsCarousel();
  setupContactForm();
  highlightActiveNavLink();
  setupComparisonSlider();
});

// Sticky Header on Scroll
function setupStickyHeader() {
  const header = document.querySelector('header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

// Mobile Navigation Menu Toggle
function setupMobileNav() {
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (!navToggle || !navMenu) return;

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !navToggle.contains(e.target) && navMenu.classList.contains('open')) {
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', false);
    }
  });
}

// Testimonials Reviews Carousel
function setupReviewsCarousel() {
  const slides = document.querySelectorAll('.review-slide');
  if (slides.length === 0) return;

  let currentIdx = 0;
  const btnPrev = document.getElementById('review-prev');
  const btnNext = document.getElementById('review-next');

  const showSlide = (idx) => {
    slides.forEach(s => s.classList.remove('active'));
    slides[idx].classList.add('active');
    currentIdx = idx;
  };

  if (btnPrev && btnNext) {
    btnPrev.addEventListener('click', () => {
      let prevIdx = currentIdx - 1;
      if (prevIdx < 0) prevIdx = slides.length - 1;
      showSlide(prevIdx);
    });

    btnNext.addEventListener('click', () => {
      let nextIdx = currentIdx + 1;
      if (nextIdx >= slides.length) nextIdx = 0;
      showSlide(nextIdx);
    });
  }

  // Auto-play carousel every 6 seconds
  let carouselInterval = setInterval(() => {
    let nextIdx = currentIdx + 1;
    if (nextIdx >= slides.length) nextIdx = 0;
    showSlide(nextIdx);
  }, 6000);

  // Pause auto-play on hover/interaction
  const wrapper = document.querySelector('.reviews-carousel-wrapper');
  if (wrapper) {
    wrapper.addEventListener('mouseenter', () => clearInterval(carouselInterval));
    wrapper.addEventListener('mouseleave', () => {
      carouselInterval = setInterval(() => {
        let nextIdx = currentIdx + 1;
        if (nextIdx >= slides.length) nextIdx = 0;
        showSlide(nextIdx);
      }, 6000);
    });
  }
}

// Contact Form Visual Simulation
function setupContactForm() {
  const contactForm = document.getElementById('contact-form');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const name = document.getElementById('c-name').value;
    
    // Animate submit button
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    setTimeout(() => {
      // Show success popup/alert
      alert(`Thank you, ${name}! Your message has been sent successfully. We will get back to you shortly.`);
      
      // Reset form
      contactForm.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }, 1500);
  });
}

// Highlight current page link in Navbar
function highlightActiveNavLink() {
  const path = window.location.pathname;
  const page = path.split("/").pop();
  
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Before-After teeth whitening comparison slider logic
function setupComparisonSlider() {
  const rangeInput = document.getElementById('before-after-range');
  const slider = document.querySelector('.comparison-slider');
  
  if (!rangeInput || !slider) return;
  
  // Set initial position
  slider.style.setProperty('--slider-pos', `${rangeInput.value}%`);
  
  // Handle dragging input range
  rangeInput.addEventListener('input', (e) => {
    slider.style.setProperty('--slider-pos', `${e.target.value}%`);
  });
}
