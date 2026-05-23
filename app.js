/**
 * Ceylonar B2B Solutions
 * Main Site Interactions, Scroll Reveals & Calendar Simulator
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 2. Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            
            // Toggle icon between menu and close
            const icon = menuToggle.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.setAttribute('data-lucide', 'x');
            } else {
                icon.setAttribute('data-lucide', 'menu');
            }
            lucide.createIcons();
        });

        // Close menu when links are clicked on mobile
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.setAttribute('data-lucide', 'menu');
                lucide.createIcons();
            });
        });
    }

    // 3. Scroll Events: Sticky Header & Back-To-Top
    const header = document.querySelector('.header');
    const backToTop = document.getElementById('back-to-top');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        if (window.scrollY > 500) {
            backToTop.style.opacity = '1';
            backToTop.style.pointerEvents = 'all';
        } else {
            backToTop.style.opacity = '0';
            backToTop.style.pointerEvents = 'none';
        }
    });

    // 4. Navigation Link Highlighting on Scroll (Intersection Observer)
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const navObserverOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px', // Trigger near center screen
        threshold: 0
    };

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, navObserverOptions);

    sections.forEach(section => navObserver.observe(section));

    // 5. Scroll Reveal Animations
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserverOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px', // Trigger slightly before element reaches bottom
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target); // Animate once
            }
        });
    }, revealObserverOptions);

    revealElements.forEach(element => revealObserver.observe(element));

    // 6. AI Media Calendar Demo Simulator Engine
    const btnGenerate = document.getElementById('btn-generate-video');
    const nicheSelect = document.getElementById('niche-select');
    const toneSelect = document.getElementById('tone-select');
    const metricScheduled = document.getElementById('metric-scheduled');
    const metricGenerated = document.getElementById('metric-generated');
    
    // Idea Templates
    const videoIdeas = {
        saas: [
            { title: "How AI Automation Saved Our Enterprise Client 45 Hours a Week", tag: "AIaaS", platform: "linkedin" },
            { title: "Building a Multi-Tenant SaaS in 2026: Node vs. Go Architecture", tag: "SaaS Dev", platform: "twitter" },
            { title: "5 Hidden API Bottlenecks Destroying Your SaaS Subscriptions", tag: "Software", platform: "youtube" },
            { title: "Zero to MVP: The Lean Product Launch Checklist for Founders", tag: "MVP Build", platform: "linkedin" },
            { title: "Deploying Private LLMs: Keeping Data Secure on AWS & GCP", tag: "AIaaS", platform: "instagram" }
        ],
        ecom: [
            { title: "We Created 120 Video Ads in 5 Minutes Using Generative AI Models", tag: "AI Video", platform: "youtube" },
            { title: "Dynamic Product Feeds: Automating Conversions via WhatsApp APIs", tag: "Software", platform: "instagram" },
            { title: "Why Custom Checkout Systems Outperform Standard Shopify Setups", tag: "Custom Dev", platform: "twitter" },
            { title: "Predictive Inventory: How Machine Learning Prevents Understocking", tag: "SaaS", platform: "linkedin" }
        ],
        finance: [
            { title: "Algorithmic Ledger Auditing: Scaling Financial Data Safety", tag: "Operations", platform: "linkedin" },
            { title: "Is Fine-Tuned AI Ready for Enterprise Expense Categorization?", tag: "AIaaS", platform: "twitter" },
            { title: "Automating Custom Payroll Portals for Distributed International Teams", tag: "Custom Dev", platform: "youtube" },
            { title: "Building Secure PCI-Compliant SaaS Architectures from Scratch", tag: "SaaS Dev", platform: "linkedin" }
        ],
        agency: [
            { title: "Scale Your Service Delivery: Custom Automations You Need Right Now", tag: "Operations", platform: "linkedin" },
            { title: "How Custom Video Media Calendars Build Retainer Trust Automatically", tag: "AI Video", platform: "youtube" },
            { title: "Building Bespoke client Intake Portals: Say Goodbye to Sheets", tag: "Software", platform: "twitter" },
            { title: "Why High-Ticket Agencies are Migrating to Private AIaaS Nodes", tag: "AIaaS", platform: "linkedin" }
        ]
    };

    const calendarColumns = ['friday', 'monday', 'wednesday', 'tuesday', 'thursday'];
    let simulatedCount = 12;
    let scheduledCount = 4;

    if (btnGenerate) {
        btnGenerate.addEventListener('click', () => {
            const niche = nicheSelect.value;
            const tone = toneSelect.value;
            
            // Random idea from selected category
            const templates = videoIdeas[niche];
            const randomItem = templates[Math.floor(Math.random() * templates.length)];
            
            // Adjust title style based on selected tone
            let formattedTitle = randomItem.title;
            if (tone === 'hype') {
                formattedTitle = `🔥 HUGE: ${formattedTitle}!!! 🚀`;
            } else if (tone === 'comedy') {
                formattedTitle = `POV: ${formattedTitle} (And it actually worked 💀)`;
            } else if (tone === 'minimal') {
                formattedTitle = `${formattedTitle.replace('!', '')}.`;
            }

            // Pick a random day column to drop the card in
            const randomDay = calendarColumns[Math.floor(Math.random() * calendarColumns.length)];
            const column = document.querySelector(`.calendar-day-column[data-day="${randomDay}"]`);
            const slot = column.querySelector('.card-slot');
            
            // Remove empty placeholder message if present
            const emptyMsg = slot.querySelector('.empty-slot-msg');
            if (emptyMsg) {
                emptyMsg.remove();
            }

            // Create new calendar item element
            const card = document.createElement('div');
            card.className = 'calendar-item status-draft';
            
            // Generate random time
            const hour = Math.floor(Math.random() * 8) + 9; // 9 AM to 5 PM
            const minute = Math.random() > 0.5 ? '00' : '30';
            const period = hour >= 12 ? 'PM' : 'AM';
            const displayHour = hour > 12 ? hour - 12 : hour;
            const timeStr = `${displayHour}:${minute} ${period}`;
            
            card.innerHTML = `
                <div class="item-header">
                    <span class="badge-status">Draft</span>
                    <span class="item-time">${timeStr}</span>
                </div>
                <h5 class="item-title">${formattedTitle}</h5>
                <div class="item-footer">
                    <span class="item-tag">${randomItem.tag}</span>
                    <i data-lucide="${randomItem.platform}" class="plat-icon"></i>
                </div>
            `;
            
            // Append with fade-in effect
            slot.appendChild(card);
            lucide.createIcons();

            // Interactively transition status from Draft to Scheduled after a quick simulated run
            setTimeout(() => {
                card.className = 'calendar-item status-scheduled';
                card.querySelector('.badge-status').textContent = 'Scheduled';
                card.querySelector('.badge-status').style.animation = 'pulse 1s';
                
                // Update metrics
                scheduledCount++;
                metricScheduled.textContent = scheduledCount;
            }, 1200);

            // Increment generated metrics
            simulatedCount++;
            metricGenerated.textContent = simulatedCount;
            
            // Subtle button ripple feedback
            btnGenerate.style.transform = 'scale(0.95)';
            setTimeout(() => btnGenerate.style.transform = 'scale(1)', 100);
        });
    }

    // 7. Contact Form Handler & Success Modal
    const contactForm = document.getElementById('contact-form');
    const successOverlay = document.getElementById('success-overlay');
    const btnCloseModal = document.getElementById('btn-close-modal');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('btn-submit-form');
            const originalContent = submitBtn.innerHTML;
            
            // Set loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <i data-lucide="loader" class="animate-spin"></i>
                <span>Processing Requirements...</span>
            `;
            lucide.createIcons();
            
            // Simulate API request
            setTimeout(() => {
                // Clear inputs
                contactForm.reset();
                
                // Restore button
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalContent;
                lucide.createIcons();
                
                // Show Success Overlay
                successOverlay.classList.add('active');
            }, 1500);
        });
    }

    // Close success overlay
    if (successOverlay && btnCloseModal) {
        btnCloseModal.addEventListener('click', () => {
            successOverlay.classList.remove('active');
        });
        
        successOverlay.addEventListener('click', (e) => {
            if (e.target === successOverlay) {
                successOverlay.classList.remove('active');
            }
        });
    }
});
