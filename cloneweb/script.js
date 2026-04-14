/**
 * Brixsa — GSAP + ScrollTrigger + SplitText + Lenis (static build).
 */

// -----------------------------------------------------------------------------
// Export html classes (keeps existing CSS selectors working)
// -----------------------------------------------------------------------------
!(function (o, c) {
    var n = c.documentElement,
        t = " w-mod-";
    n.className += t + "js";
    if (
        "ontouchstart" in o ||
        (o.DocumentTouch && c instanceof DocumentTouch)
    ) {
        n.className += t + "touch";
    }
})(window, document);
document.documentElement.classList.add("w-mod-ix3");

function initOffCanvasMenu() {
    const nav = document.querySelector(".navbar");
    if (!nav) return;
    const openBtn = nav.querySelector(".navbar_button");
    const closeBtn = nav.querySelector(".navbar_off-canvas_close");
    const open = () => {
        nav.classList.add("is-menu-open");
        document.body.classList.add("menu-open");
    };
    const close = () => {
        nav.classList.remove("is-menu-open");
        document.body.classList.remove("menu-open");
    };
    openBtn?.addEventListener("click", open);
    closeBtn?.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") close();
    });
}

function initPropertyFilterDropdowns() {
    document.querySelectorAll(".property-filter_dropdown.w-dropdown").forEach((dd) => {
        const toggle = dd.querySelector(".w-dropdown-toggle");
        const list = dd.querySelector(".w-dropdown-list");
        if (!toggle || !list) return;
        toggle.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const willOpen = !list.classList.contains("w--open");
            document.querySelectorAll(".property-filter_pane.w--open").forEach((pane) => {
                if (pane !== list) pane.classList.remove("w--open");
            });
            list.classList.toggle("w--open", willOpen);
        });
    });
    document.addEventListener("click", () => {
        document.querySelectorAll(".property-filter_pane.w--open").forEach((pane) => {
            pane.classList.remove("w--open");
        });
    });
}

/** Promo overlay: Explore all pages → grid; close buttons. */
function initCoverPopup() {
    const cover = document.querySelector(".cover_page-popup");
    if (!cover) return;

    const explore = cover.querySelector(".cover_button-item");
    const smallClose = cover.querySelector(".cross_item-link.small-popup");
    const bigClose = cover.querySelector(".cross_item-link.cover");

    explore?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        cover.classList.add("is-grid-open");
    });

    smallClose?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        cover.classList.add("is-dismissed");
    });

    bigClose?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        cover.classList.remove("is-grid-open");
    });
}

/** Scroll / load fades for [data-w-id] elements that shipped with opacity:0. */
function initIxFallbackAnimations() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    const cover = document.querySelector(".cover_page-popup");
    const hero = document.querySelector(".section_home_hero");

    const needsReveal = (el) => {
        const st = el.getAttribute("style") || "";
        return /opacity:\s*0\b/.test(st);
    };

    if (hero) {
        const heroReveal = Array.from(hero.querySelectorAll("[data-w-id]")).filter(
            (el) => needsReveal(el) && !(cover && cover.contains(el))
        );
        if (heroReveal.length) {
            gsap.from(heroReveal, {
                opacity: 0,
                y: 40,
                duration: 0.95,
                ease: "power2.out",
                stagger: 0.1,
                delay: 0.15,
                clearProps: "opacity,transform",
            });
        }
    }

    document.querySelectorAll("[data-w-id]").forEach((el) => {
        if (cover && cover.contains(el)) return;
        if (hero && hero.contains(el)) return;
        if (!needsReveal(el)) return;

        gsap.fromTo(
            el,
            { opacity: 0, y: 40 },
            {
                opacity: 1,
                y: 0,
                duration: 0.9,
                ease: "power2.out",
                clearProps: "opacity,transform",
                scrollTrigger: {
                    trigger: el,
                    start: "top 90%",
                    once: true,
                },
            }
        );
    });
}

/** “View” circle cursor on image / cards. */
function initCustomCursor() {
    const cursor = document.querySelector(".custom-cursor");
    if (!cursor || typeof gsap === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const TRIGGER_SELECTOR =
        ".property-listing_card, .property-listing_image, .home_hero_slider_image, .home_hero_slider_card, .custom_slider_thumbnail, .featured_item, .home_services_item, .location_item, .agents_card, .blogs_card, .blogs_image, .testimony_image-wrap, .cover-card_item";

    gsap.set(cursor, {
        xPercent: -50,
        yPercent: -50,
        scale: 0.5,
        opacity: 0,
        force3D: true,
    });

    const xTo = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3.out" });

    let active = false;

    function onPointerMove(e) {
        xTo(e.clientX);
        yTo(e.clientY);
    }

    function show(e) {
        if (active) return;
        active = true;
        document.body.classList.add("custom-cursor-active");
        cursor.classList.add("is-visible");
        const x = e.clientX;
        const y = e.clientY;
        gsap.set(cursor, { x, y });
        xTo(x);
        yTo(y);
        window.addEventListener("pointermove", onPointerMove);
        gsap.to(cursor, {
            opacity: 1,
            scale: 1,
            duration: 0.35,
            ease: "power2.out",
        });
    }

    function hide() {
        if (!active) return;
        active = false;
        window.removeEventListener("pointermove", onPointerMove);
        gsap.to(cursor, {
            opacity: 0,
            scale: 0.5,
            duration: 0.25,
            ease: "power2.in",
            onComplete: () => {
                cursor.classList.remove("is-visible");
                document.body.classList.remove("custom-cursor-active");
            },
        });
    }

    document.body.addEventListener("pointerover", (e) => {
        if (!e.target.closest(TRIGGER_SELECTOR)) return;
        show(e);
    });

    document.body.addEventListener("pointerout", (e) => {
        const from = e.target.closest(TRIGGER_SELECTOR);
        if (!from) return;
        const next = e.relatedTarget;
        if (next && from.contains(next)) return;
        if (next && next.closest(TRIGGER_SELECTOR)) return;
        hide();
    });
}

// -----------------------------------------------------------------------------
// Lenis - smooth scrolling (ScrollTrigger sync)
// -----------------------------------------------------------------------------
function initLenis() {
    if (typeof Lenis === "undefined") return null;
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
    return lenis;
}

// ============================================
// COUNTER ANIMATION WITH GSAP
// ============================================

function initCounterAnimations() {
    const counterElements = document.querySelectorAll(".counter");

    counterElements?.forEach(counterItem => {
        gsap.from(counterItem, {
            textContent: 0,
            duration: 4,
            ease: "power1.in",
            snap: { textContent: 1 },
            scrollTrigger: {
                trigger: counterItem,
                start: "top 95%",
                once: true
            },
            onUpdate: function () {
                const counterValue = Math.ceil(parseInt(counterItem.textContent) || 0);
                counterItem.textContent = counterValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
            }
        });
    });
}

function initHeroSliderAnimations() {
    document.querySelectorAll(".section_home_hero").forEach(section => {
        const heroSliderWrap = section.querySelector(".home_hero_slider");
        if (!heroSliderWrap) return;

        const heroSliderItems = heroSliderWrap.querySelectorAll(".home_hero_slider_item");
        const heroThumbnailContainer = section.querySelector(".custom_slider_thumbnail");
        const totalHeroSlides = heroSliderItems.length;
        let heroActiveIndex = 0;
        let heroCurrentTimeline = null;
        let heroAutoplayInterval;

        function startHeroAutoplay() {
            if (heroAutoplayInterval) heroAutoplayInterval.kill();
            heroAutoplayInterval = gsap.delayedCall(7, () => {
                goNextHero(heroActiveIndex + 1);
                startHeroAutoplay();
            });
        }

        function buildHeroThumbnails() {
            while (heroThumbnailContainer.firstChild) {
                heroThumbnailContainer.removeChild(heroThumbnailContainer.firstChild); // Safe clear without innerHTML
            }

            heroSliderItems.forEach((item, index) => {
                const heroImgElement = item.querySelector(".home_hero_slider_image img");
                if (!heroImgElement) return;

                const heroImgSrc = heroImgElement.getAttribute("src");

                const heroThumbnail = document.createElement("div");
                heroThumbnail.className = `thumbnail ${index === 0 ? "active" : ""}`;
                heroThumbnail.dataset.index = index;

                const img = document.createElement("img");
                img.className = "object-cover-fit";
                img.src = heroImgSrc;
                img.alt = `Thumbnail ${index + 1}`;

                heroThumbnail.appendChild(img);
                heroThumbnailContainer.appendChild(heroThumbnail);
            });

            // Animate thumbnails with GSAP
            const heroThumbnails = heroThumbnailContainer.querySelectorAll('.thumbnail');
            gsap.from(heroThumbnails, {
                scale: 0,
                duration: 0.5,
                stagger: 0.1,
                ease: "back.out(1.7)"
            });
        }


        buildHeroThumbnails();
        const heroThumbnails = section.querySelectorAll(".thumbnail");

        function moveHeroSlide(nextIndex, forwards) {
            if (nextIndex === heroActiveIndex) return;
            if (heroCurrentTimeline) {
                heroCurrentTimeline.kill();
                heroCurrentTimeline = null;
            }

            // Animate thumbnails with GSAP
            gsap.to(heroThumbnails, {
                scale: 1,
                duration: 0.3,
                ease: "power1.out"
            });
            heroThumbnails.forEach(thumb => thumb.classList.remove("active"));

            heroThumbnails[nextIndex].classList.add("active");
            gsap.to(heroThumbnails[nextIndex], {
                scale: 1.1,
                duration: 0.3,
                ease: "power1.out"
            });

            const prevHeroItem = heroSliderItems[heroActiveIndex];
            const nextHeroItem = heroSliderItems[nextIndex];
            const oldHeroIndex = heroActiveIndex;
            heroActiveIndex = nextIndex;

            // Set z-index with GSAP
            heroSliderItems.forEach((item, i) => {
                gsap.set(item, {
                    zIndex: i === nextIndex ? 2 : (i === oldHeroIndex ? 1 : 0)
                });
            });

            const nextHeroSliderImage = nextHeroItem.querySelector(".home_hero_slider_image img");
            if (nextHeroSliderImage) {
                gsap.set(nextHeroSliderImage, { scale: 1.15 });
            }

            prevHeroItem.classList.add("is-active");
            nextHeroItem.classList.add("is-active");

            const heroTitleFrom = forwards ? 100 : -100;
            const heroTitleDelay = forwards ? "<50%" : "<";

            heroCurrentTimeline = gsap.timeline({
                defaults: { duration: 1, ease: "power1.out" },
                onComplete: () => {
                    prevHeroItem.classList.remove("is-active");
                    heroSliderItems.forEach((item, i) => {
                        gsap.set(item, { zIndex: i === heroActiveIndex ? 2 : 0 });
                    });

                    const activeHeroSliderImage = nextHeroItem.querySelector(".home_hero_slider_image img");
                    if (activeHeroSliderImage) {
                        gsap.to(activeHeroSliderImage, {
                            scale: 1,
                            duration: 4,
                            ease: "power1.out"
                        });
                    }

                    heroCurrentTimeline = null;
                }
            });

            // Slide transitions with GSAP
            if (forwards) {
                heroCurrentTimeline.fromTo(
                    nextHeroItem,
                    { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" },
                    { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, -30% 100%)" }
                );
                heroCurrentTimeline.fromTo(
                    prevHeroItem,
                    { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
                    { clipPath: "polygon(0% 0%, 0% 0%, -30% 100%, 0% 100%)" },
                    "<"
                );
            } else {
                heroCurrentTimeline.fromTo(
                    nextHeroItem,
                    { clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)" },
                    { clipPath: "polygon(0% 0%, 100% 0%, 130% 100%, 0% 100%)" }
                );
                heroCurrentTimeline.fromTo(
                    prevHeroItem,
                    { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
                    { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 130% 100%)" },
                    "<"
                );
            }

            // Animate text with GSAP
            const heroTitleElements = nextHeroItem.querySelectorAll(".home_hero_slider_meta");
            heroCurrentTimeline.fromTo(
                heroTitleElements,
                { yPercent: heroTitleFrom, autoAlpha: 0 },
                { yPercent: 0, autoAlpha: 1, duration: 0.5 },
                heroTitleDelay
            );
        }

        function goNextHero(num) {
            const nextHeroIndex = num >= totalHeroSlides ? 0 : num;
            moveHeroSlide(nextHeroIndex, true);
            startHeroAutoplay();
        }

        function goPrevHero(num) {
            const nextHeroIndex = num < 0 ? totalHeroSlides - 1 : num;
            moveHeroSlide(nextHeroIndex, false);
            startHeroAutoplay();
        }

        // Initialize first slide animation with GSAP
        const firstHeroSliderImage = heroSliderItems[0]?.querySelector(".home_hero_slider_image img");
        if (firstHeroSliderImage) {
            gsap.fromTo(
                firstHeroSliderImage,
                { scale: 1.15 },
                { scale: 1, duration: 4, ease: "power1.out" }
            );
        }

        gsap.set(heroThumbnails[0], { scale: 1.1 });

        startHeroAutoplay();

        // Setup arrow controls with GSAP hover effects
        section.querySelectorAll(".slider_button").forEach(arrow => {
            if (arrow.classList.contains("is-next")) {
                arrow.addEventListener("click", () => {
                    goNextHero(heroActiveIndex + 1);
                    startHeroAutoplay();
                });
            }
            if (arrow.classList.contains("is-prev")) {
                arrow.addEventListener("click", () => {
                    goPrevHero(heroActiveIndex - 1);
                    startHeroAutoplay();
                });
            }
        });

        // Setup thumbnail controls with GSAP hover effects
        heroThumbnails.forEach((thumb) => {
            thumb.addEventListener("click", () => {
                const index = parseInt(thumb.dataset.index);
                moveHeroSlide(index, index > heroActiveIndex);
                startHeroAutoplay();
            });
        });
    });
}

// ============================================
// TESTIMONY SLIDER WITH GSAP
// ============================================

function initTestimonySliderAnimations() {
    const testimonyImageWrap = document.querySelector('.testimony_image-wrap');
    const testimonyImages = testimonyImageWrap?.querySelectorAll('.testimony_image') || [];
    const testimonyTextWrap = document.querySelector('.testimony_text-wrap');
    const testimonyTexts = testimonyTextWrap?.querySelectorAll('.testimony_text') || [];
    const testimonyNextArrow = document.querySelector('.testimony_arrow.is-next');
    const testimonyPrevArrow = document.querySelector('.testimony_arrow.is-prev');

    if (!testimonyImageWrap || !testimonyTextWrap || !testimonyNextArrow || !testimonyPrevArrow ||
        testimonyImages.length === 0 || testimonyTexts.length === 0) {
        return;
    }

    let testimonyActiveIndex = 0;
    let testimonyCurrentTimeline = null;
    let testimonyAutoplayInterval = null;

    function startTestimonyAutoplay() {
        if (testimonyAutoplayInterval) testimonyAutoplayInterval.kill();
        testimonyAutoplayInterval = gsap.delayedCall(7, () => {
            goNextTestimony();
            startTestimonyAutoplay();
        });
    }

    function moveTestimonySlide(nextIndex, direction) {
        if (nextIndex === testimonyActiveIndex) return;

        if (testimonyCurrentTimeline) {
            testimonyCurrentTimeline.kill();
            testimonyCurrentTimeline = null;
        }

        const prevTestimonyImage = testimonyImages[testimonyActiveIndex];
        const nextTestimonyImage = testimonyImages[nextIndex];
        const prevTestimonyText = testimonyTexts[testimonyActiveIndex];
        const nextTestimonyText = testimonyTexts[nextIndex];

        testimonyImages.forEach((img, i) => img.classList.toggle('is-active', i === nextIndex));
        testimonyTexts.forEach((text, i) => text.classList.toggle('is-active', i === nextIndex));

        gsap.set(prevTestimonyImage, { zIndex: 1, autoAlpha: 1 });
        gsap.set(nextTestimonyImage, { zIndex: 2, autoAlpha: 1 });
        gsap.set(prevTestimonyText, { zIndex: 1, autoAlpha: 1 });
        gsap.set(nextTestimonyText, { zIndex: 2, autoAlpha: 1 });

        const oldTestimonyIndex = testimonyActiveIndex;
        testimonyActiveIndex = nextIndex;

        testimonyCurrentTimeline = gsap.timeline({
            defaults: {
                duration: 1,
                ease: 'power2.inOut'
            },
            onComplete: () => {
                if (testimonyActiveIndex !== oldTestimonyIndex) {
                    gsap.set(prevTestimonyImage, { autoAlpha: 0, zIndex: 0 });
                    gsap.set(prevTestimonyText, { autoAlpha: 0, zIndex: 0 });
                }

                testimonyImages.forEach((img, i) => {
                    if (i !== testimonyActiveIndex) {
                        gsap.set(img, { zIndex: 0, autoAlpha: 0 });
                    }
                });
                testimonyTexts.forEach((text, i) => {
                    if (i !== testimonyActiveIndex) {
                        gsap.set(text, { zIndex: 0, autoAlpha: 0 });
                    }
                });

                gsap.set(testimonyImages[testimonyActiveIndex], { zIndex: 2, autoAlpha: 1 });
                gsap.set(testimonyTexts[testimonyActiveIndex], { zIndex: 2, autoAlpha: 1 });

                testimonyCurrentTimeline = null;
            }
        });

        if (direction === 'next') {
            testimonyCurrentTimeline.fromTo(
                nextTestimonyImage,
                { clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)' },
                { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }
            );
            testimonyCurrentTimeline.fromTo(
                prevTestimonyImage,
                { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
                { clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)' },
                '<'
            );
        } else {
            testimonyCurrentTimeline.fromTo(
                nextTestimonyImage,
                { clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)' },
                { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }
            );
            testimonyCurrentTimeline.fromTo(
                prevTestimonyImage,
                { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
                { clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)' },
                '<'
            );
        }

        testimonyCurrentTimeline.fromTo(
            prevTestimonyText,
            { y: 0, autoAlpha: 1 },
            { y: -50, autoAlpha: 0, duration: 0.5 },
            '<'
        );
        testimonyCurrentTimeline.fromTo(
            nextTestimonyText,
            { y: 50, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.5 },
            '<'
        );
    }

    function goNextTestimony() {
        const nextTestimonyIndex = (testimonyActiveIndex + 1) % testimonyImages.length;
        moveTestimonySlide(nextTestimonyIndex, 'next');
        startTestimonyAutoplay();
    }

    function goPrevTestimony() {
        const prevTestimonyIndex = (testimonyActiveIndex - 1 + testimonyImages.length) % testimonyImages.length;
        moveTestimonySlide(prevTestimonyIndex, 'prev');
        startTestimonyAutoplay();
    }

    // Initialize slider state with GSAP
    testimonyImages.forEach((img, index) => {
        img.classList.toggle('is-active', index === testimonyActiveIndex);
        gsap.set(img, {
            autoAlpha: index === testimonyActiveIndex ? 1 : 0,
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            zIndex: index === testimonyActiveIndex ? 2 : 0
        });
    });

    testimonyTexts.forEach((text, index) => {
        text.classList.toggle('is-active', index === testimonyActiveIndex);
        gsap.set(text, {
            autoAlpha: index === testimonyActiveIndex ? 1 : 0,
            y: index === testimonyActiveIndex ? 0 : 50,
            zIndex: index === testimonyActiveIndex ? 2 : 0
        });
    });

    // Setup click handlers
    testimonyNextArrow.addEventListener('click', goNextTestimony);
    testimonyPrevArrow.addEventListener('click', goPrevTestimony);

    // Start autoplay with GSAP
    startTestimonyAutoplay();
}

// ============================================
// EXPERTISE SECTION WITH GSAP
// ============================================

function initExpertiseAnimations() {
    const expertiseFiguresContainer = document.querySelector('.home_expertise_figures');
    const expertiseInnerContainer = document.querySelector('.home_expertise_inner');
    const expertiseTextWrap = document.querySelector('.home_expertise_text_wrap');
    const expertiseTextItems = expertiseTextWrap?.querySelectorAll('.home_expertise_text') || [];

    if (!expertiseFiguresContainer || !expertiseInnerContainer || !expertiseTextItems.length) return;

    const expertiseImageElements = expertiseFiguresContainer.querySelectorAll('.home_expertise_image');
    const expertiseItemElements = expertiseInnerContainer.querySelectorAll('.home_expertise_item');

    // Initialize with GSAP
    gsap.set(expertiseImageElements, {
        position: 'absolute',
        top: 0,
        left: 0,
        autoAlpha: 0,
        zIndex: 0,
        scale: 1
    });

    gsap.set(expertiseImageElements[0], {
        autoAlpha: 1,
        zIndex: 2,
        scale: 1
    });

    expertiseItemElements[0].classList.add('is-active');
    expertiseTextItems[0].classList.add('is-active');
    gsap.set(expertiseTextItems[0], { y: 0, autoAlpha: 1 });

    gsap.set(Array.from(expertiseTextItems).slice(1), { y: 40, autoAlpha: 0 });

    // Setup hover animations with GSAP
    expertiseItemElements.forEach((item, itemIndex) => {
        item.addEventListener('mouseenter', () => {
            expertiseItemElements.forEach(el => el.classList.remove('is-active'));
            item.classList.add('is-active');

            const expertiseImageTransitionTL = gsap.timeline();

            expertiseImageTransitionTL.to(expertiseImageElements, {
                autoAlpha: 0,
                zIndex: 0,
                scale: 1,
                duration: 0.3,
                ease: 'power2.inOut'
            });

            expertiseImageTransitionTL.fromTo(
                expertiseImageElements[itemIndex],
                { autoAlpha: 0, scale: 1.3, zIndex: 2 },
                { autoAlpha: 1, scale: 1, zIndex: 2, duration: 0.5, ease: 'power2.out' },
                '-=0.2'
            );

            expertiseTextItems.forEach((text, index) => {
                if (index === itemIndex) {
                    text.classList.add('is-active');
                    gsap.to(text, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.out' });
                } else {
                    text.classList.remove('is-active');
                    gsap.to(text, { y: 40, autoAlpha: 0, duration: 0.5, ease: 'power2.out' });
                }
            });
        });
    });
}

// ============================================
// LOCATION SECTION WITH GSAP
// ============================================

function initLocationAnimations() {
    const locationTextElements = document.querySelectorAll('.location_text');
    const locationImageContainer = document.querySelector('.home_location_image_list');
    const locationImageItems = document.querySelectorAll('.home_location_image_item');

    if (!locationTextElements.length || !locationImageContainer || !locationImageItems.length) return;

    // Initialize with GSAP
    gsap.set(locationImageItems, {
        position: 'absolute',
        top: 0,
        left: 0,
        autoAlpha: 0,
        scale: 0.6
    });

    locationTextElements.forEach(textElement => {
        const locationTitleElement = textElement.querySelector('.location_title');
        if (locationTitleElement) locationTitleElement.classList.remove('is-active');
    });

    // Setup hover animations with GSAP
    locationTextElements.forEach((textElement, textIndex) => {
        textElement.addEventListener('mouseenter', () => {
            locationTextElements.forEach(el => {
                const title = el.querySelector('.location_title');
                if (title) title.classList.remove('is-active');
            });

            const hoveredLocationTitle = textElement.querySelector('.location_title');
            if (hoveredLocationTitle) hoveredLocationTitle.classList.add('is-active');

            const locationImageTL = gsap.timeline();

            locationImageTL.to(locationImageItems, {
                autoAlpha: 0,
                scale: 0.6,
                duration: 0.3,
                ease: 'power2.inOut'
            });

            locationImageTL.fromTo(
                locationImageItems[textIndex],
                { autoAlpha: 0, scale: 0.6 },
                { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.out' },
                '-=0.15'
            );
        });
    });
}


gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.config({ nullTargetWarn: false });

document.addEventListener("DOMContentLoaded", () => {
    initOffCanvasMenu();
    initPropertyFilterDropdowns();
    initCoverPopup();
    initCustomCursor();
    initIxFallbackAnimations();
    initLenis();
    initCounterAnimations();
    initHeroSliderAnimations();
    initTestimonySliderAnimations();
    initExpertiseAnimations();
    initLocationAnimations();
    ScrollTrigger.refresh();
});
