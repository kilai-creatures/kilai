(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Announcement Bar
     ------------------------------------------------------------------------ */
  var announcementBar = document.getElementById("announcement-bar");
  var announcementClose = document.getElementById("announcement-close");

  if (announcementBar && announcementClose) {
    announcementClose.addEventListener("click", function () {
      announcementBar.classList.add("is-dismissed");
      var brand = document.querySelector(".brand-mark");
      if (brand) brand.focus();
    });
  }

  /* ------------------------------------------------------------------------
     Navigation Drawer
     ------------------------------------------------------------------------ */
  var menuTrigger = document.getElementById("menu-trigger");
  var navDrawer = document.getElementById("nav-drawer");
  var drawerClose = document.getElementById("drawer-close");
  var drawerBackdrop = document.getElementById("nav-drawer-backdrop");
  var lastFocusedElement = null;

  function openDrawer() {
    if (!navDrawer || !menuTrigger) return;
    lastFocusedElement = document.activeElement;
    navDrawer.hidden = false;
    navDrawer.setAttribute("aria-hidden", "false");
    menuTrigger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (drawerClose) drawerClose.focus();
  }

  function closeDrawer(restoreFocus) {
    if (!navDrawer || !menuTrigger || navDrawer.hidden) return;
    navDrawer.hidden = true;
    navDrawer.setAttribute("aria-hidden", "true");
    menuTrigger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (restoreFocus && lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  if (menuTrigger) menuTrigger.addEventListener("click", openDrawer);
  if (drawerClose) {
    drawerClose.addEventListener("click", function () {
      closeDrawer(true);
    });
  }
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener("click", function () {
      closeDrawer(true);
    });
  }

  document.querySelectorAll(".drawer-link, .drawer-cta").forEach(function (link) {
    link.addEventListener("click", function () {
      closeDrawer(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navDrawer && !navDrawer.hidden) {
      closeDrawer(true);
    }
  });

  /* ------------------------------------------------------------------------
     Interactive Kilai Branching Tree (Click Dot -> Mini Popover -> Redirect)
     ------------------------------------------------------------------------ */
  var BRANCH_DATA = {
    individuals: {
      title: "Individuals",
      body: "Connect with people who share your interests, needs, skills or ambitions.",
      href: "#get-started",
      cta: "Find Your Connection →",
      intent: "requirement",
    },
    startups: {
      title: "Startups",
      body: "Find talent, collaborators and people who can help turn ideas into reality.",
      href: "#get-started",
      cta: "Submit a Requirement →",
      intent: "requirement",
    },
    businesses: {
      title: "Businesses",
      body: "Discover the right people and resources to support your business needs.",
      href: "#get-started",
      cta: "Connect with Kilai →",
      intent: "requirement",
    },
    agencies: {
      title: "Agencies",
      body: "Build partnerships, collaborate on projects and expand your network.",
      href: "#get-started",
      cta: "Join the Network →",
      intent: "join",
    },
    professionals: {
      title: "Professionals & Freelancers",
      body: "Showcase your capabilities and discover opportunities to work with others.",
      href: "#get-started",
      cta: "Offer Your Capabilities →",
      intent: "capabilities",
    },
    students: {
      title: "Students",
      body: "Connect with startups, explore real-world opportunities and become part of a wider professional community.",
      href: "students.html",
      cta: "Open Student Network →",
      intent: "student",
    },
  };

  var treeStage = document.getElementById("tree-stage");
  var treeNodes = document.querySelectorAll(".tree-node");
  var treePaths = document.querySelectorAll(".tree-branch-path");
  var popover = document.getElementById("branch-popover");
  var popoverTitle = document.getElementById("branch-popover-title");
  var popoverBody = document.getElementById("branch-popover-body");
  var popoverCta = document.getElementById("branch-popover-cta");
  var currentBranch = null;

  function closePopover() {
    currentBranch = null;
    if (popover) popover.hidden = true;
    treeNodes.forEach(function (btn) {
      btn.classList.remove("is-active");
      btn.setAttribute("aria-expanded", "false");
    });
    treePaths.forEach(function (path) {
      path.classList.remove("is-active");
    });
  }

  function positionPopoverUnderNode(node) {
    if (!treeStage || !popover || !node) return;
    var stageRect = treeStage.getBoundingClientRect();
    var nodeRect = node.getBoundingClientRect();
    var popWidth = popover.offsetWidth || 220;

    var centerX = nodeRect.left - stageRect.left + nodeRect.width / 2;
    var minCenter = popWidth / 2 + 8;
    var maxCenter = Math.max(minCenter, stageRect.width - popWidth / 2 - 8);
    var clampedX = Math.min(Math.max(centerX, minCenter), maxCenter);

    var topPos = nodeRect.bottom - stageRect.top + 14;
    popover.style.left = clampedX.toFixed(1) + "px";
    popover.style.top = topPos.toFixed(1) + "px";
  }

  function openBranchPopover(node) {
    var branchId = node.getAttribute("data-branch");
    var data = BRANCH_DATA[branchId];
    if (!data || !popover) return;

    if (currentBranch === branchId && !popover.hidden) {
      closePopover();
      return;
    }

    currentBranch = branchId;

    treeNodes.forEach(function (btn) {
      var active = btn === node;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-expanded", active ? "true" : "false");
    });

    treePaths.forEach(function (path) {
      path.classList.toggle("is-active", path.getAttribute("data-branch") === branchId);
    });

    if (popoverTitle) popoverTitle.textContent = data.title;
    if (popoverBody) popoverBody.textContent = data.body;
    if (popoverCta) popoverCta.textContent = data.cta;

    popover.setAttribute("href", data.href);
    if (data.intent) {
      popover.setAttribute("data-select-intent", data.intent);
    } else {
      popover.removeAttribute("data-select-intent");
    }

    popover.hidden = false;
    positionPopoverUnderNode(node);
  }

  treeNodes.forEach(function (node) {
    node.addEventListener("click", function (event) {
      event.stopPropagation();
      openBranchPopover(node);
    });
  });

  if (popover) {
    popover.addEventListener("click", function () {
      var intent = popover.getAttribute("data-select-intent");
      if (intent) setIntent(intent);
      if (popover.getAttribute("href").charAt(0) === "#") {
        closePopover();
      }
    });
  }

  document.addEventListener("click", function (event) {
    if (popover && !popover.hidden && treeStage && !treeStage.contains(event.target)) {
      closePopover();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && popover && !popover.hidden) {
      closePopover();
    }
  });

  window.addEventListener("resize", function () {
    if (currentBranch && popover && !popover.hidden) {
      var activeNode = document.querySelector('.tree-node[data-branch="' + currentBranch + '"]');
      if (activeNode) positionPopoverUnderNode(activeNode);
    }
  });

  /* ------------------------------------------------------------------------
     Student Page: Interactive Focus Explorer (students.html)
     ------------------------------------------------------------------------ */
  var STUDENT_TOPICS = {
    communities: {
      tag: "FOCUS 01 · COMMUNITIES",
      title: "College-based Kilai communities",
      body: "Students can discover their interests, develop practical capabilities and connect with people who can help them grow.",
      highlight: "College-based Kilai communities + peer circles",
    },
    startups: {
      tag: "FOCUS 02 · STARTUPS",
      title: "Connections with startups and businesses",
      body: "Connect with startups, explore real-world opportunities and become part of a wider professional community.",
      highlight: "Connections with startups and businesses",
    },
    projects: {
      tag: "FOCUS 03 · PROJECTS",
      title: "Real-world projects and opportunities",
      body: "We believe students shouldn’t have to wait until graduation to become part of the professional world.",
      highlight: "Real-world projects and opportunities",
    },
    leads: {
      tag: "FOCUS 04 · CAMPUS LEADS",
      title: "Student-led campus networks",
      body: "Become a part of building a connected student ecosystem through college-based Kilai communities and future institutional and college-club collaborations.",
      highlight: "Student-led campus networks + college-club collaborations",
    },
    circles: {
      tag: "FOCUS 02 · CIRCLES",
      title: "Skill and interest-based circles",
      body: "Students can discover their interests, develop practical capabilities and connect with people who can help them grow.",
      highlight: "Skill and interest-based circles",
    },
    campus: {
      tag: "FOCUS 03 · CAMPUSES",
      title: "Student-led campus networks",
      body: "College-based Kilai communities connecting students beyond their campuses with real-world projects and opportunities.",
      highlight: "Student-led campus networks",
    },
    clubs: {
      tag: "FOCUS 04 · COLLABORATIONS",
      title: "Future institutional and college-club collaborations",
      body: "Become a part of building a connected student ecosystem across colleges, student clubs, and organizations.",
      highlight: "Institutional and college-club collaborations",
    },
  };

  var topicButtons = document.querySelectorAll("[data-student-topic]");
  var topicPanel = document.getElementById("student-topic-panel");
  var topicTag = document.getElementById("student-topic-tag");
  var topicTitle = document.getElementById("student-topic-title");
  var topicBody = document.getElementById("student-topic-body");

  topicButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-student-topic");
      var item = STUDENT_TOPICS[key];
      if (!item) return;

      topicButtons.forEach(function (other) {
        var active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-selected", active ? "true" : "false");
      });

      if (topicTag) topicTag.textContent = item.tag;
      if (topicTitle) topicTitle.textContent = item.title;
      if (topicBody) topicBody.textContent = item.body;
      if (topicPanel && !topicTitle) {
        var panelH3 = topicPanel.querySelector("h3");
        var panelP = topicPanel.querySelector("p");
        var panelHighlight = topicPanel.querySelector(".topic-highlight");
        if (panelH3) panelH3.textContent = item.title;
        if (panelP) panelP.textContent = item.body;
        if (panelHighlight && item.highlight) panelHighlight.textContent = item.highlight;
      }
    });
  });

  /* ------------------------------------------------------------------------
     Student Page: Shopping List & Live Cart Sidebar + Legacy Step Builder
     ------------------------------------------------------------------------ */
  var cartCards = document.querySelectorAll("[data-cart-card]");
  var cartListEl = document.getElementById("cart-items-list");
  var cartCountEl = document.getElementById("cart-count");
  var cartSidebarEl = document.getElementById("student-cart");
  var cartTrolleyEl = document.getElementById("cart-trolley-target");
  var cartBasketOverlayEl = document.getElementById("cart-basket-overlay");
  var trolleyParcels = document.querySelectorAll("[data-trolley-parcel]");
  var cartTierPills = document.querySelectorAll("#cart-tiers .cart-tier-pill");
  var cartCheckoutBtn = document.getElementById("cart-checkout-btn");
  var cartGoBtn = document.getElementById("cart-go-btn");
  var builderStatus = document.getElementById("builder-progress-note");
  var cartItems = [];

  function triggerTrolleyCatch() {
    if (cartTrolleyEl) {
      cartTrolleyEl.classList.remove("is-catching");
      void cartTrolleyEl.offsetWidth;
      cartTrolleyEl.classList.add("is-catching");
    }
    if (cartSidebarEl) {
      cartSidebarEl.classList.remove("is-bumping");
      void cartSidebarEl.offsetWidth;
      cartSidebarEl.classList.add("is-bumping");
    }
  }

  function animateJumpToTrolley(sourceCard, labelText) {
    if (!sourceCard || !cartTrolleyEl) {
      triggerTrolleyCatch();
      return;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      triggerTrolleyCatch();
      return;
    }

    var startRect = sourceCard.getBoundingClientRect();
    var endTarget = cartBasketOverlayEl || cartTrolleyEl;
    var endRect = endTarget.getBoundingClientRect();
    var startX = startRect.left + startRect.width / 2;
    var startY = startRect.top + startRect.height / 2;
    var endX = endRect.left + endRect.width / 2;
    var endY = endRect.top + endRect.height / 2;

    var token = document.createElement("div");
    token.className = "fly-to-cart-token";
    token.textContent = labelText;
    document.body.appendChild(token);

    var duration = 480;
    var startTime = performance.now();

    function step(now) {
      var progress = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var curX = startX + (endX - startX) * eased;
      var arcLift = -110 * Math.sin(Math.PI * progress);
      var curY = startY + (endY - startY) * eased + arcLift;
      var scale = 1 - 0.55 * eased;
      var rot = -12 * Math.sin(Math.PI * progress);

      token.style.left = curX + "px";
      token.style.top = curY + "px";
      token.style.transform = "translate(-50%, -50%) scale(" + scale.toFixed(3) + ") rotate(" + rot.toFixed(1) + "deg)";
      token.style.opacity = progress > 0.85 ? String((1 - progress) / 0.15) : "1";

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        if (token.parentNode) token.parentNode.removeChild(token);
        triggerTrolleyCatch();
      }
    }

    requestAnimationFrame(step);
  }

  function renderCart(animateBump, sourceCard, jumpedLabel) {
    if (!cartListEl) return;
    cartCards.forEach(function (card) {
      var title = card.getAttribute("data-cart-card");
      var picked = cartItems.some(function (item) {
        return item.title === title;
      });
      card.classList.toggle("is-picked", picked);
      var btn = card.querySelector("[data-cart-add]");
      if (btn) btn.textContent = picked ? "Added to Cart ✓" : "+ Add to Cart";
    });

    if (cartCountEl) cartCountEl.textContent = cartItems.length + " / 4";
    var cartBillTotalEl = document.getElementById("cart-bill-total");
    if (cartBillTotalEl) cartBillTotalEl.textContent = cartItems.length + " / 4";
    cartTierPills.forEach(function (pill, idx) {
      pill.classList.toggle("is-filled", idx < cartItems.length);
    });
    trolleyParcels.forEach(function (parcel) {
      var key = parcel.getAttribute("data-trolley-parcel");
      var isFilled = cartItems.some(function (item) {
        return item.short === key;
      });
      parcel.classList.toggle("is-filled", isFilled);
    });

    cartListEl.innerHTML = "";
    for (var i = 0; i < 4; i++) {
      if (cartItems[i]) {
        var row = document.createElement("div");
        row.className = "cart-item-row";
        var meta = document.createElement("div");
        meta.className = "cart-item-meta";
        var strong = document.createElement("span");
        strong.textContent = cartItems[i].title;
        var sub = document.createElement("small");
        sub.textContent = cartItems[i].sub;
        meta.appendChild(strong);
        meta.appendChild(sub);

        var rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "cart-remove-btn";
        rmBtn.setAttribute("aria-label", "Remove " + cartItems[i].title);
        rmBtn.textContent = "×";
        (function (removeTitle) {
          rmBtn.addEventListener("click", function () {
            cartItems = cartItems.filter(function (entry) {
              return entry.title !== removeTitle;
            });
            renderCart(false);
          });
        })(cartItems[i].title);

        row.appendChild(meta);
        row.appendChild(rmBtn);
        cartListEl.appendChild(row);
      } else {
        var empty = document.createElement("div");
        empty.className = "cart-empty-slot";
        empty.textContent = i === 0 ? "Slot 01 — Click any box to add to cart" : "Slot 0" + (i + 1) + " — Empty slot";
        cartListEl.appendChild(empty);
      }
    }

    if (builderStatus) {
      builderStatus.textContent =
        cartItems.length === 4
          ? "Cart full (4 / 4) — Click GO → to bring your selections straight into the form!"
          : cartItems.length > 0
            ? cartItems.length + " of 4 steps in your cart — One connection can lead to many possibilities."
            : "Click any step card on the left to add it to your cart.";
    }

    if (cartGoBtn) {
      cartGoBtn.hidden = cartItems.length < 4;
    }

    if (animateBump) {
      if (sourceCard) {
        animateJumpToTrolley(sourceCard, jumpedLabel || "Added!");
      } else {
        triggerTrolleyCatch();
      }
    }
  }

  if (cartCards.length && cartListEl) {
    cartCards.forEach(function (card) {
      card.addEventListener("click", function () {
        var title = card.getAttribute("data-cart-card");
        var shortName = card.getAttribute("data-cart-short") || title;
        var sub = card.getAttribute("data-cart-sub") || "";
        var exists = cartItems.some(function (item) {
          return item.title === title;
        });
        if (exists) {
          cartItems = cartItems.filter(function (item) {
            return item.title !== title;
          });
          renderCart(false);
        } else {
          cartItems.push({ title: title, short: shortName, sub: sub });
          renderCart(true, card, shortName);
        }
      });
    });

    function sendCartToForm() {
      var noteEl = document.getElementById("note-input");
      var trackTitle = document.querySelector("#student-topic-panel h3");
      var trackText = trackTitle ? trackTitle.textContent.trim() : "";
      if (noteEl && cartItems.length > 0) {
        var summary = cartItems.map(function (i) { return i.title; }).join(" | ");
        noteEl.value = (trackText ? "Track: " + trackText + "\n" : "") + "Selected Cart Path: " + summary;
        noteEl.classList.remove("is-prefilled");
        void noteEl.offsetWidth;
        noteEl.classList.add("is-prefilled");
      }
    }

    function scrollToStudentForm() {
      var formSection = document.getElementById("campus-lead");
      var nameEl = document.getElementById("name-input");
      if (formSection) formSection.scrollIntoView({ behavior: "smooth" });
      if (nameEl) {
        setTimeout(function () { nameEl.focus(); }, 450);
      }
    }

    function triggerCartGoFlow(event) {
      event.preventDefault();
      sendCartToForm();
      var deliveredDock = document.getElementById("delivered-cart-dock");
      if (cartTrolleyEl && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        cartTrolleyEl.classList.remove("is-driving-off");
        void cartTrolleyEl.offsetWidth;
        cartTrolleyEl.classList.add("is-driving-off");
        setTimeout(function () {
          scrollToStudentForm();
          if (deliveredDock) {
            deliveredDock.hidden = false;
            deliveredDock.classList.remove("is-arriving");
            void deliveredDock.offsetWidth;
            deliveredDock.classList.add("is-arriving");
          }
        }, 480);
        setTimeout(function () {
          cartTrolleyEl.classList.remove("is-driving-off");
        }, 1150);
      } else {
        scrollToStudentForm();
        if (deliveredDock) deliveredDock.hidden = false;
      }
    }

    if (cartCheckoutBtn) {
      cartCheckoutBtn.addEventListener("click", triggerCartGoFlow);
    }

    if (cartGoBtn) {
      cartGoBtn.addEventListener("click", triggerCartGoFlow);
    }

    /* Student Form Role Pills & Multi-Select Skill Chips */
    var rolePills = document.querySelectorAll("[data-role-pill]");
    var roleInput = document.getElementById("student-role-input");
    rolePills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var val = pill.getAttribute("data-role-pill");
        if (roleInput) roleInput.value = val;
        rolePills.forEach(function (p) {
          p.classList.toggle("is-active", p === pill);
        });
      });
    });

    var skillChips = document.querySelectorAll("[data-skill-chip]");
    skillChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chip.classList.toggle("is-active");
      });
    });

    var mascotImg = document.getElementById("kilai-mascot-img");
    if (mascotImg) {
      mascotImg.addEventListener("click", function () {
        mascotImg.classList.remove("is-cheering");
        void mascotImg.offsetWidth;
        mascotImg.classList.add("is-cheering");
      });
    }

    /* What We're Building Coverflow Carousel + Auto-Next + "More" Data Modal */
    var CF_DETAILS = [
      {
        tag: "01 · COMMUNITY",
        title: "College-based Kilai communities",
        summary: "Campus-rooted circles where students share skills, ideas and real opportunities across departments.",
        points: [
          "Open circles for individuals, builders, learners and creators on campus.",
          "Collaborate with peers who share your interests, ambitions or project needs.",
          "Stay connected beyond campus silos with the wider Kilai network.",
        ],
      },
      {
        tag: "02 · CAMPUS LEADS",
        title: "Student-led campus networks",
        summary: "Driven by Campus Leads who build bridges between students, peers, clubs and external opportunities.",
        points: [
          "Lead and shape a connected student community inside your college.",
          "Connect students on campus with mentors, founders and real collaborations.",
          "Apply directly below to bring Kilai to your campus.",
        ],
      },
      {
        tag: "03 · CIRCLES",
        title: "Skill & interest-based circles",
        summary: "Discover your interests, develop practical capabilities and connect with people who help you grow.",
        points: [
          "Group around real skills—tech, design, marketing, startups and research.",
          "Showcase what you can build and offer your capabilities to live teams.",
          "Turn shared learning into collaborative peer projects.",
        ],
      },
      {
        tag: "04 · STARTUPS",
        title: "Connections with startups & businesses",
        summary: "Bridge the gap between campus talent and startups or agencies looking for collaborators.",
        points: [
          "Students might already have the exact skills a startup needs.",
          "Startups might have an opportunity waiting for the right student.",
          "Meaningful P2P introductions without gatekeeping.",
        ],
      },
      {
        tag: "05 · VENTURES",
        title: "Student startups & early support",
        summary: "Turn student ideas into startups — connect with founders, mentors and early-stage investment circles.",
        points: [
          "Find technical co-builders, designers and collaborators on or off campus.",
          "Connect with experienced founders, operators and early-stage support circles.",
          "Grow an early student idea into an active venture.",
        ],
      },
      {
        tag: "06 · COLLABORATIONS",
        title: "College-club collaborations",
        summary: "Future institutional and college-club collaborations connecting campuses to the wider Kilai ecosystem.",
        points: [
          "Partner with college clubs, student societies and campus initiatives.",
          "Run shared meetups, showcases and skill-sharing collaborations.",
          "Open wider ecosystem doors for every active club member.",
        ],
      },
    ];

    var cfStage = document.getElementById("coverflow-stage");
    var cfCards = document.querySelectorAll("#coverflow-stage .cf-card");
    var cfPrev = document.getElementById("coverflow-prev");
    var cfNext = document.getElementById("coverflow-next");
    var cfModal = document.getElementById("cf-detail-modal");
    var cfModalBackdrop = document.getElementById("cf-modal-backdrop");
    var cfModalClose = document.getElementById("cf-modal-close");
    var cfModalTag = document.getElementById("cf-modal-tag");
    var cfModalTitle = document.getElementById("cf-modal-title");
    var cfModalSummary = document.getElementById("cf-modal-summary");
    var cfModalPoints = document.getElementById("cf-modal-points");
    var cfModalCta = document.getElementById("cf-modal-cta");
    var activeModalTitle = "";

    if (cfCards.length) {
      var cfIndex = 0;
      var cfLen = cfCards.length;
      var cfAutoTimer = null;
      var cfHoverPaused = false;
      var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      function updateCoverflow() {
        var prevIdx = (cfIndex - 1 + cfLen) % cfLen;
        var nextIdx = (cfIndex + 1) % cfLen;
        cfCards.forEach(function (card, idx) {
          card.classList.remove("is-center", "is-prev", "is-next", "is-hidden-left", "is-hidden-right");
          if (idx === cfIndex) {
            card.classList.add("is-center");
          } else if (idx === prevIdx) {
            card.classList.add("is-prev");
          } else if (idx === nextIdx) {
            card.classList.add("is-next");
          } else {
            var diff = (idx - cfIndex + cfLen) % cfLen;
            card.classList.add(diff > cfLen / 2 ? "is-hidden-left" : "is-hidden-right");
          }
        });
      }

      function startAutoNext() {
        if (reducedMotion || cfHoverPaused || (cfModal && !cfModal.hidden)) return;
        clearInterval(cfAutoTimer);
        cfAutoTimer = setInterval(function () {
          cfIndex = (cfIndex + 1) % cfLen;
          updateCoverflow();
        }, 3800);
      }

      function openCfModal(idx) {
        var data = CF_DETAILS[idx];
        if (!data || !cfModal) return;
        activeModalTitle = data.title;
        clearInterval(cfAutoTimer);
        if (cfModalTag) cfModalTag.textContent = data.tag;
        if (cfModalTitle) cfModalTitle.textContent = data.title;
        if (cfModalSummary) cfModalSummary.textContent = data.summary;
        if (cfModalPoints) {
          cfModalPoints.innerHTML = "";
          data.points.forEach(function (pt) {
            var li = document.createElement("li");
            li.textContent = pt;
            cfModalPoints.appendChild(li);
          });
        }
        cfModal.hidden = false;
        if (cfModalClose) cfModalClose.focus();
      }

      function closeCfModal() {
        if (!cfModal || cfModal.hidden) return;
        cfModal.hidden = true;
        startAutoNext();
      }

      if (cfPrev) {
        cfPrev.addEventListener("click", function () {
          cfIndex = (cfIndex - 1 + cfLen) % cfLen;
          updateCoverflow();
          startAutoNext();
        });
      }
      if (cfNext) {
        cfNext.addEventListener("click", function () {
          cfIndex = (cfIndex + 1) % cfLen;
          updateCoverflow();
          startAutoNext();
        });
      }

      document.querySelectorAll("[data-cf-more]").forEach(function (btn) {
        btn.addEventListener("click", function (event) {
          event.stopPropagation();
          var idx = parseInt(btn.getAttribute("data-cf-more"), 10);
          if (!isNaN(idx)) {
            cfIndex = idx;
            updateCoverflow();
            openCfModal(idx);
          }
        });
      });

      cfCards.forEach(function (card, idx) {
        card.addEventListener("click", function (event) {
          if (idx !== cfIndex) {
            event.preventDefault();
            cfIndex = idx;
            updateCoverflow();
            startAutoNext();
          }
        });
      });

      if (cfStage) {
        cfStage.addEventListener("mouseenter", function () {
          cfHoverPaused = true;
          clearInterval(cfAutoTimer);
        });
        cfStage.addEventListener("mouseleave", function () {
          cfHoverPaused = false;
          startAutoNext();
        });
      }

      if (cfModalClose) cfModalClose.addEventListener("click", closeCfModal);
      if (cfModalBackdrop) cfModalBackdrop.addEventListener("click", closeCfModal);
      if (cfModalCta) {
        cfModalCta.addEventListener("click", function () {
          var noteEl = document.getElementById("note-input");
          if (noteEl && activeModalTitle) {
            noteEl.value = "Interested in: " + activeModalTitle;
          }
          closeCfModal();
        });
      }
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && cfModal && !cfModal.hidden) closeCfModal();
      });

      updateCoverflow();
      startAutoNext();
    }
  }

  var builderButtons = document.querySelectorAll("[data-builder-step]");
  if (builderButtons.length) {
    builderButtons.forEach(function (stepBtn) {
      stepBtn.addEventListener("click", function () {
        stepBtn.classList.toggle("is-picked");
        var pickedCount = document.querySelectorAll("[data-builder-step].is-picked").length;
        if (builderStatus) {
          builderStatus.textContent =
            pickedCount > 0
              ? pickedCount + " of 4 steps selected — One connection can lead to many possibilities."
              : "Click any step to mark your path — One connection can lead to many possibilities.";
        }
      });
    });
  }

  var VISION_QUOTES = [
    {
      kicker: "01 · HERO PHILOSOPHY",
      quote: "Every person has something to offer. Every opportunity needs someone. We believe the world doesn’t need more disconnected networks. It needs better connections.",
    },
    {
      kicker: "02 · WHAT IS KILAI?",
      quote: "We don’t believe opportunities should remain limited by who you already know. We believe the right connection can open an entirely new possibility.",
    },
    {
      kicker: "06 · THE KILAI NETWORK",
      quote: "As our network grows, so do the possibilities for collaboration, learning, opportunity and growth. A network that grows through people, powered by connections.",
    },
    {
      kicker: "08 · OUR VISION",
      quote: "Our vision is not just to connect people. It’s to create a world that grows through connections.",
    },
  ];
  var quoteIndex = 0;
  var quoteTextEl = document.getElementById("vision-quote-text");
  var quoteKickerEl = document.getElementById("vision-quote-kicker");
  var quotePrevBtn = document.getElementById("vision-quote-prev");
  var quoteNextBtn = document.getElementById("vision-quote-next");

  function renderVisionQuote() {
    var entry = VISION_QUOTES[quoteIndex];
    if (!entry) return;
    if (quoteTextEl) quoteTextEl.textContent = "“" + entry.quote + "”";
    if (quoteKickerEl) quoteKickerEl.textContent = entry.kicker;
  }

  if (quotePrevBtn) {
    quotePrevBtn.addEventListener("click", function () {
      quoteIndex = (quoteIndex - 1 + VISION_QUOTES.length) % VISION_QUOTES.length;
      renderVisionQuote();
    });
  }
  if (quoteNextBtn) {
    quoteNextBtn.addEventListener("click", function () {
      quoteIndex = (quoteIndex + 1) % VISION_QUOTES.length;
      renderVisionQuote();
    });
  }

  /* ------------------------------------------------------------------------
     Closing Call to Action: Connect Intent Switcher & Form
     ------------------------------------------------------------------------ */
  var INTENT_CONFIG = {
    requirement: {
      tab: "requirement",
      label: "Share your need",
      placeholder:
        "Tell us what you are looking for — a person, skill, service, collaborator or opportunity",
      button: "Submit a Requirement",
      confirm: "Thank you, {name}. Your requirement note has been prepared locally.",
    },
    capabilities: {
      tab: "capabilities",
      label: "Offer your capabilities",
      placeholder:
        "Share your skills, domain focus or the kind of projects and teams you want to support",
      button: "Offer Your Capabilities",
      confirm: "Thank you, {name}. Your capabilities note has been prepared locally.",
    },
    campus: {
      tab: "campus",
      label: "Bring Kilai to your campus",
      placeholder:
        "Share your college or campus, student circles, and how you want to build a campus network",
      button: "Apply as Campus Lead",
      confirm: "Thank you, {name}. Your Campus Lead application note has been prepared locally.",
    },
    join: {
      tab: "join",
      label: "Join the Kilai network",
      placeholder:
        "Tell us who you are (individual, student, startup, business, agency or professional) and how you would like to connect",
      button: "Join the Network",
      confirm: "Thank you, {name}. Your Kilai network note has been prepared locally.",
    },
    student: {
      tab: "capabilities",
      label: "Explore the Kilai Student Network",
      placeholder:
        "Share your campus, skills, interests and the startups or projects you want to connect with",
      button: "Explore Student Network",
      confirm: "Thank you, {name}. Your Student Network note has been prepared locally.",
    },
  };

  var intentTabs = document.querySelectorAll(".intent-tab");
  var intentInput = document.getElementById("intent-input");
  var emailInput = document.getElementById("email-input");
  var noteLabel = document.getElementById("note-label");
  var noteInput = document.getElementById("note-input");
  var submitBtn = document.getElementById("submit-btn");
  var interestForm = document.getElementById("interest-form") || document.getElementById("connect-form");
  var formStatus = document.getElementById("form-status");
  var activeIntent = "requirement";

  function setIntent(intent, options) {
    var preserveStatus = options && options.preserveStatus;
    var cfg = INTENT_CONFIG[intent] || INTENT_CONFIG.requirement;
    activeIntent = INTENT_CONFIG[intent] ? intent : "requirement";

    if (intentInput) intentInput.value = activeIntent;

    intentTabs.forEach(function (tab) {
      var tabKey = tab.getAttribute("data-intent");
      var match = tabKey === activeIntent || (tabKey === cfg.tab && !document.querySelector('.intent-tab[data-intent="' + activeIntent + '"]'));
      tab.classList.toggle("is-active", match);
      tab.setAttribute("aria-selected", match ? "true" : "false");
    });

    if (noteLabel) noteLabel.textContent = cfg.label;
    if (noteInput) noteInput.placeholder = cfg.placeholder;
    if (submitBtn) submitBtn.textContent = cfg.button;

    if (formStatus && !preserveStatus) {
      formStatus.textContent = "";
      formStatus.className = "form-status";
    }
  }

  intentTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setIntent(tab.getAttribute("data-intent"));
    });
  });

  document.querySelectorAll("[data-select-intent]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var intent = trigger.getAttribute("data-select-intent");
      if (intent) setIntent(intent);
      if (trigger.tagName === "BUTTON") {
        var nameField = document.getElementById("name-input");
        if (nameField) nameField.focus();
      }
    });
  });

  if (interestForm && formStatus) {
    interestForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameVal = (document.getElementById("name-input").value || "").trim();
      var emailVal = (emailInput.value || "").trim();
      var noteVal = (noteInput.value || "").trim();
      var campusInput = document.getElementById("campus-input");
      var campusVal = campusInput ? campusInput.value.trim() : "";
      var roleValEl = document.getElementById("student-role-input");
      var roleVal = roleValEl ? roleValEl.value : "";
      var selectedSkills = Array.prototype.map.call(
        document.querySelectorAll("[data-skill-chip].is-active"),
        function (el) { return el.getAttribute("data-skill-chip"); }
      );
      var current = intentInput ? intentInput.value : "requirement";
      var cfg = INTENT_CONFIG[current] || INTENT_CONFIG.requirement;

      if (campusInput && (!window.KilaiAuth || !window.KilaiAuth.getUser())) {
        formStatus.textContent = "Please sign in with your Student account or Google before submitting this form.";
        formStatus.className = "form-status is-error";
        return;
      }

      if (!nameVal || !emailVal || !noteVal || emailVal.indexOf("@") === -1 || (campusInput && !campusVal)) {
        formStatus.textContent = "Please fill in your name, valid email" + (campusInput ? ", campus" : "") + ", and note.";
        formStatus.className = "form-status is-error";
        return;
      }

      interestForm.reset();
      if (roleValEl && roleVal) roleValEl.value = roleVal;
      setIntent(current, { preserveStatus: true });
      if (campusInput) {
        if (window.KilaiAuth && window.KilaiAuth.getUser()) {
          var currentU = window.KilaiAuth.getUser();
          currentU.name = nameVal;
          currentU.email = emailVal;
          currentU.campus = campusVal;
          if (selectedSkills.length) currentU.skills = selectedSkills.join(", ");
          window.KilaiAuth.saveUser(currentU);
          if (window.KilaiAuth.saveApplication) {
            window.KilaiAuth.saveApplication({
              name: nameVal,
              email: emailVal,
              campus: campusVal,
              year: (document.getElementById("year-input") || {}).value || "",
              role: roleVal || "Student",
              skills: selectedSkills,
              note: noteVal,
            });
          }
        }
        var extra = roleVal ? " as " + roleVal : "";
        var skillSummary = selectedSkills.length ? " (" + selectedSkills.join(", ") + ")" : "";
        formStatus.textContent = "Thank you, " + nameVal + " (" + campusVal + "). Your student profile" + extra + skillSummary + " has been saved locally.";
      } else {
        formStatus.textContent = cfg.confirm.replace("{name}", nameVal);
      }
      formStatus.className = "form-status";
    });
  }

  /* ------------------------------------------------------------------------
     Student Form Login Gate (students.html)
     ------------------------------------------------------------------------ */
  function syncStudentFormGate() {
    var gate = document.getElementById("student-login-gate");
    var fieldset = document.getElementById("student-form-fieldset");
    var titleEl = document.getElementById("login-gate-title");
    var subEl = document.getElementById("login-gate-sub");
    var actionsEl = document.getElementById("login-gate-actions");
    if (!gate || !fieldset) return;

    var user = window.KilaiAuth ? window.KilaiAuth.getUser() : null;
    if (user) {
      gate.classList.add("is-unlocked");
      fieldset.disabled = false;
      if (titleEl) titleEl.textContent = "Signed in as " + user.name;
      if (subEl) subEl.textContent = user.email + " • Form unlocked & profile synced with Kilai Club.";
      if (actionsEl) {
        actionsEl.innerHTML = '<a href="clubs.html" class="gate-email-btn">Open Club Portal &rarr;</a>';
      }
      var nameEl = document.getElementById("name-input");
      var emailEl = document.getElementById("email-input");
      var campusEl = document.getElementById("campus-input");
      var yearEl = document.getElementById("year-input");
      if (nameEl && !nameEl.value) nameEl.value = user.name || "";
      if (emailEl && !emailEl.value) emailEl.value = user.email || "";
      if (campusEl && !campusEl.value && user.campus) campusEl.value = user.campus;
      if (yearEl && !yearEl.value && user.year) yearEl.value = user.year;
    } else {
      gate.classList.remove("is-unlocked");
      fieldset.disabled = true;
      if (titleEl) titleEl.textContent = "Sign in before filling out your application";
      if (subEl) subEl.textContent = "Use your Student Email or Google account to unlock & pre-fill this form.";
      if (actionsEl) {
        actionsEl.innerHTML =
          '<a href="login.html?mode=google&returnTo=students.html%23campus-lead" class="gate-google-btn">Continue with Google</a>' +
          '<a href="login.html?returnTo=students.html%23campus-lead" class="gate-email-btn">Student Login &rarr;</a>';
      }
    }
  }

  document.addEventListener("kilai:auth-changed", syncStudentFormGate);
  syncStudentFormGate();

  /* ------------------------------------------------------------------------
     Shared Hero Spark / Bridge Playground (students.html & index.html)
     ------------------------------------------------------------------------ */
  function initConnectionBridge(cfg) {
    var stage = document.getElementById(cfg.stageId);
    var nodes = document.querySelectorAll("[" + cfg.nodeAttr + "]");
    if (!stage || nodes.length < 2) return;

    var beam = document.getElementById(cfg.beamId);
    var beamShadow = document.getElementById(cfg.shadowId);
    var endA = document.getElementById(cfg.endAId);
    var endB = document.getElementById(cfg.endBId);
    var hub = document.getElementById(cfg.hubId);
    var randomBtn = document.getElementById(cfg.randomId);
    var sendBtn = document.getElementById(cfg.sendId);
    var readout = document.getElementById(cfg.readoutId);
    var pairEl = document.getElementById(cfg.pairId);
    var msgEl = document.getElementById(cfg.msgId);

    var selectedPair = cfg.initialPair.slice();
    var allNames = Array.prototype.map.call(nodes, function (n) {
      return n.getAttribute(cfg.nodeAttr);
    });

    function positionBridge(animate) {
      var firstBtn = document.querySelector("[" + cfg.nodeAttr + '="' + selectedPair[0] + '"]');
      var secondBtn = document.querySelector("[" + cfg.nodeAttr + '="' + selectedPair[1] + '"]');
      if (!firstBtn || !secondBtn) return;

      if (beam) {
        var stageRect = stage.getBoundingClientRect();
        var r1 = firstBtn.getBoundingClientRect();
        var r2 = secondBtn.getBoundingClientRect();
        var x1, y1, x2, y2;

        if (stageRect.width > 0 && stageRect.height > 0) {
          x1 = ((r1.left + r1.width / 2 - stageRect.left) / stageRect.width) * 460;
          y1 = ((r1.top + r1.height / 2 - stageRect.top) / stageRect.height) * 360;
          x2 = ((r2.left + r2.width / 2 - stageRect.left) / stageRect.width) * 460;
          y2 = ((r2.top + r2.height / 2 - stageRect.top) / stageRect.height) * 360;
        } else {
          x1 = (parseFloat(firstBtn.style.left) / 100) * 460;
          y1 = (parseFloat(firstBtn.style.top) / 100) * 360;
          x2 = (parseFloat(secondBtn.style.left) / 100) * 460;
          y2 = (parseFloat(secondBtn.style.top) / 100) * 360;
        }

        var rawMidX = (x1 + x2) / 2;
        var rawMidY = (y1 + y2) / 2;
        var dx = x2 - x1;
        var dy = y2 - y1;
        var dist = Math.hypot(dx, dy) || 1;
        var nx = -dy / dist;
        var ny = dx / dist;
        if (ny > 0) { nx = -nx; ny = -ny; }
        var curveAmt = Math.min(54, Math.max(26, dist * 0.22));
        var ctrlX = Math.min(420, Math.max(40, rawMidX + nx * curveAmt));
        var ctrlY = Math.min(310, Math.max(36, rawMidY + ny * curveAmt));
        var pathD = "M" + x1.toFixed(1) + " " + y1.toFixed(1) + " Q" + ctrlX.toFixed(1) + " " + ctrlY.toFixed(1) + " " + x2.toFixed(1) + " " + y2.toFixed(1);

        [beam, beamShadow].forEach(function (pathEl) {
          if (pathEl) pathEl.setAttribute("d", pathD);
        });
        if (endA) {
          endA.setAttribute("cx", x1.toFixed(1));
          endA.setAttribute("cy", y1.toFixed(1));
        }
        if (endB) {
          endB.setAttribute("cx", x2.toFixed(1));
          endB.setAttribute("cy", y2.toFixed(1));
        }

        var midX = 0.25 * x1 + 0.5 * ctrlX + 0.25 * x2;
        var midY = 0.25 * y1 + 0.5 * ctrlY + 0.25 * y2;
        if (hub) {
          hub.style.left = ((midX / 460) * 100).toFixed(2) + "%";
          hub.style.top = ((midY / 360) * 100).toFixed(2) + "%";
        }
      }

      nodes.forEach(function (n) {
        n.classList.toggle("is-selected", selectedPair.indexOf(n.getAttribute(cfg.nodeAttr)) !== -1);
      });

      var key = [selectedPair[0], selectedPair[1]].sort().join("+");
      if (pairEl) pairEl.textContent = selectedPair[0].toUpperCase() + " ↔ " + selectedPair[1].toUpperCase();
      if (msgEl) msgEl.textContent = cfg.messages[key] || cfg.fallback;
      if (animate && readout) {
        var peekEl = document.getElementById("hero-panda-peek");
        if (peekEl) {
          var foxSet = [
            "assets/kilai-mascot.png",
            "assets/kilai-fox-vibe-1.png",
            "assets/kilai-fox-vibe-2.png",
          ];
          var nextIdx = ((peekEl._foxIdx || 0) + 1) % foxSet.length;
          peekEl._foxIdx = nextIdx;
          peekEl.src = foxSet[nextIdx];
        }
        readout.classList.remove("is-sparking");
        void readout.offsetWidth;
        readout.classList.add("is-sparking");
      }
    }

    nodes.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute(cfg.nodeAttr);
        if (selectedPair.indexOf(name) === -1) {
          selectedPair = [selectedPair[1], name];
        }
        positionBridge(true);
      });
    });

    if (randomBtn) {
      randomBtn.addEventListener("click", function () {
        var currentKey = [selectedPair[0], selectedPair[1]].sort().join("+");
        var a, b, tries = 0;
        do {
          a = allNames[Math.floor(Math.random() * allNames.length)];
          b = allNames[Math.floor(Math.random() * allNames.length)];
          tries++;
        } while ((a === b || [a, b].sort().join("+") === currentKey) && tries < 12);
        selectedPair = [a, b];
        positionBridge(true);
      });
    }

    if (sendBtn) {
      sendBtn.addEventListener("click", function () {
        var noteEl = document.getElementById("note-input");
        if (noteEl) {
          noteEl.value = cfg.notePrefix + selectedPair[0] + " ↔ " + selectedPair[1] + "\n" + (msgEl ? msgEl.textContent : "");
          noteEl.classList.remove("is-prefilled");
          void noteEl.offsetWidth;
          noteEl.classList.add("is-prefilled");
        }
      });
    }

    window.addEventListener("resize", function () {
      positionBridge(false);
    });
    positionBridge(false);
  }

  initConnectionBridge({
    stageId: "hero-spark-stage",
    nodeAttr: "data-spark-node",
    beamId: "spark-beam",
    shadowId: "spark-beam-shadow",
    endAId: "spark-end-a",
    endBId: "spark-end-b",
    hubId: "spark-hub-badge",
    randomId: "spark-random-btn",
    sendId: "spark-send-btn",
    readoutId: "hero-spark-readout",
    pairId: "spark-readout-pair",
    msgId: "spark-readout-msg",
    initialPair: ["Students", "Startups"],
    notePrefix: "Connection Spark: ",
    fallback: "Two sides of Kilai sparked — one connection opens many possibilities.",
    messages: {
      "Startups+Students": "A student might have the skills a startup needs — and startups have real opportunities.",
      "Skills+Students": "Discover practical capabilities and showcase what you can build across Kilai.",
      "Ideas+Students": "Turn campus curiosity and ideas into real-world collaborations.",
      "Campus Clubs+Students": "Connect student-led campus networks and college clubs to the wider network.",
      "Skills+Startups": "Bridge startup talent needs with students ready to build.",
      "Ideas+Startups": "Find early founders, mentors and builders ready to turn ideas into reality.",
      "Campus Clubs+Startups": "Partner campus entrepreneurship and maker clubs with active startups.",
      "Ideas+Skills": "Match makers and thinkers across circles to create something together.",
      "Campus Clubs+Skills": "Build skill-and-interest circles right inside your college community.",
      "Campus Clubs+Ideas": "Turn student club concepts into active campus-wide initiatives.",
    },
  });

  /* ------------------------------------------------------------------------
     Main Hero: Interactive Full-Screen Mini Grid-Box Canvas (index.html)
     ------------------------------------------------------------------------ */
  var heroGridBg = document.getElementById("hero-grid-bg");
  if (heroGridBg) {
    var tones = ["ochre", "terracotta", "brown", "sand"];
    var cellsList = [];
    var gridCols = 8;
    var aliveTimer = null;
    var reducedGridMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function triggerHeroRipple(originR, originC) {
      if (reducedGridMotion || !cellsList.length) return;
      cellsList.forEach(function (tile) {
        var r = parseInt(tile.getAttribute("data-r"), 10);
        var c = parseInt(tile.getAttribute("data-c"), 10);
        var dist = Math.abs(r - originR) + Math.abs(c - originC);
        if (dist > 6) return;
        setTimeout(function () {
          tile.classList.add("is-ripple");
          clearTimeout(tile._rippleTimer);
          tile._rippleTimer = setTimeout(function () {
            tile.classList.remove("is-ripple");
          }, 420);
        }, dist * 45);
      });
    }

    function buildHeroMiniGrid() {
      var rect = heroGridBg.getBoundingClientRect();
      var cols = Math.max(8, Math.ceil((rect.width || window.innerWidth) / 58));
      var rows = Math.max(6, Math.ceil((rect.height || window.innerHeight) / 58));
      gridCols = cols;
      var total = cols * rows;
      heroGridBg.innerHTML = "";
      cellsList = [];

      for (var i = 0; i < total; i++) {
        var cell = document.createElement("div");
        cell.className = "mini-grid-cell";
        var r = Math.floor(i / cols);
        var c = i % cols;
        var tone = tones[(r * 3 + c * 5) % tones.length];
        cell.style.setProperty("--cell-delay", Math.min(900, (r + c) * 28) + "ms");
        cell.setAttribute("data-tone", tone);
        cell.setAttribute("data-r", String(r));
        cell.setAttribute("data-c", String(c));
        // Give a curated pattern (~22%) of landing grid cells resting Kilai colors
        if ((r * 7 + c * 11) % 9 === 0 || (r + c * 3) % 11 === 2) {
          cell.classList.add("is-tinted");
        }
        cell.addEventListener("mouseenter", function () {
          var el = this;
          el.classList.add("is-lit");
          clearTimeout(el._litTimer);
          el._litTimer = setTimeout(function () {
            el.classList.remove("is-lit");
          }, 550);
        });
        cell.addEventListener("click", function () {
          triggerHeroRipple(
            parseInt(this.getAttribute("data-r"), 10),
            parseInt(this.getAttribute("data-c"), 10)
          );
        });
        heroGridBg.appendChild(cell);
        cellsList.push(cell);
      }
    }

    function startAlivePulse() {
      if (reducedGridMotion) return;
      clearInterval(aliveTimer);
      aliveTimer = setInterval(function () {
        if (!cellsList.length || document.hidden) return;
        // Automatically shift colors on 3 resting tinted boxes & pulse 2 new tiles
        for (var k = 0; k < 3; k++) {
          var pick = cellsList[Math.floor(Math.random() * cellsList.length)];
          if (!pick) continue;
          (function (tile) {
            var curTone = tile.getAttribute("data-tone");
            var nextTone = tones[Math.floor(Math.random() * tones.length)];
            if (nextTone === curTone) {
              nextTone = tones[(tones.indexOf(curTone) + 1) % tones.length];
            }
            tile.setAttribute("data-tone", nextTone);
            if (!tile.classList.contains("is-tinted") && Math.random() < 0.45) {
              tile.classList.add("is-tinted");
            } else if (tile.classList.contains("is-tinted") && Math.random() < 0.2) {
              tile.classList.remove("is-tinted");
            }
            tile.classList.add("is-alive");
            clearTimeout(tile._aliveTimer);
            tile._aliveTimer = setTimeout(function () {
              tile.classList.remove("is-alive");
            }, 1400);
          })(pick);
        }
      }, 420);
    }

    buildHeroMiniGrid();
    startAlivePulse();
    var gridResizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(gridResizeTimer);
      gridResizeTimer = setTimeout(buildHeroMiniGrid, 160);
    });
  }
})();
