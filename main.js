(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Announcement Bar
     ------------------------------------------------------------------------ */
  var announcementBar = document.getElementById("announcement-bar");
  var announcementClose = document.getElementById("announcement-close");

  if (announcementBar && announcementClose) {
    if (Date.now() >= Date.parse('2027-01-08T00:00:00+05:30')) {
      announcementBar.querySelector('.issue-stamp').textContent='KILAI 2027';
      announcementBar.querySelector('.issue-stamp + span').textContent='Find your next startup connection.';
    }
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
      cta: "Explore next steps →",
      intent: "requirement",
    },
    startups: {
      title: "Startups",
      body: "Find talent, collaborators and people who can help turn ideas into reality.",
      href: "#get-started",
      cta: "Explore next steps →",
      intent: "requirement",
    },
    businesses: {
      title: "Businesses",
      body: "Discover the right people and resources to support your business needs.",
      href: "#get-started",
      cta: "Explore next steps →",
      intent: "requirement",
    },
    agencies: {
      title: "Agencies",
      body: "Build partnerships, collaborate on projects and expand your network.",
      href: "#get-started",
      cta: "Explore next steps →",
      intent: "join",
    },
    professionals: {
      title: "Professionals & Freelancers",
      body: "Showcase your capabilities and discover opportunities to work with others.",
      href: "#get-started",
      cta: "Explore next steps →",
      intent: "capabilities",
    },
    students: {
      title: "Students",
      body: "Connect with startups, explore real-world opportunities and become part of a wider professional community.",
      href: "students.html",
      cta: "Explore next steps →",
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
