(function () {
  var STORAGE_KEY = "kilai_club_portal_v2";
  var VIBE_KEY = "kilai_club_saas_vibe";
  var AVATAR_COLORS = ["#ffd147", "#ff6b4a", "#38d3b3", "#57b8ff", "#b490ff"];

  var DEFAULT_CLUB = {
    id: "kilai",
    name: "Kilai",
    campus: "People to People • Student Chapter",
    members: [
      {
        id: "m1",
        name: "Ananya Raman",
        email: "ananya@kilai.campus",
        campus: "Main Campus Chapter",
        year: "B.Des Product · Final Year",
        skill: "Product & Community",
        role: "Core Lead",
        bio: "Connecting student builders with early founders for live weekend sprints.",
        eventsAttended: 6,
        avatarColor: "#ffd147",
      },
      {
        id: "m2",
        name: "Karthik V.",
        email: "karthik@kilai.campus",
        campus: "Engineering Block",
        year: "B.Tech CSE · 3rd Year",
        skill: "Frontend & Motion",
        role: "Member",
        bio: "Building interactive web products and helping clubs launch faster.",
        eventsAttended: 4,
        avatarColor: "#38d3b3",
      },
      {
        id: "m3",
        name: "Rohan M.",
        email: "rohan@kilai.campus",
        campus: "Design & Arts Block",
        year: "B.A. Visual Media · 2nd Year",
        skill: "Visual Design & Music",
        role: "Member",
        bio: "Running poster zines, soundsets, and campus brand collaborations.",
        eventsAttended: 5,
        avatarColor: "#b490ff",
      },
      {
        id: "m4",
        name: "Meera S.",
        email: "meera@kilai.campus",
        campus: "Business School",
        year: "BBA Startups · 2nd Year",
        skill: "Startup Partnerships",
        role: "Applicant",
        bio: "Excited to bridge startup founders and college clubs.",
        eventsAttended: 1,
        avatarColor: "#57b8ff",
      },
    ],
    events: [
      { id: "e1", title: "Kilai Sunny Build Night", date: "2026-01-16", location: "Main Campus Courtyard", rsvps: 18, done: false },
      { id: "e2", title: "Founders x Students Jam Session", date: "2026-01-24", location: "Rooftop Studio B", rsvps: 14, done: false },
    ],
    tasks: [
      { id: "t1", text: "Pair 4 student builders with early-stage founders", done: false },
      { id: "t2", text: "Publish bright meetup schedule for campus circle", done: true },
    ],
    shoutouts: [
      { id: "s1", author: "Ananya Raman", text: "Bring your half-baked ideas this Friday — we match skills live!" },
      { id: "s2", author: "Karthik V.", text: "Looking for 1 UI/UX designer for a weekend startup prototype." },
    ],
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_CLUB));
  }

  function loadClub() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      var parsed = JSON.parse(raw);
      return parsed && Array.isArray(parsed.members) ? parsed : cloneDefault();
    } catch (e) {
      return cloneDefault();
    }
  }

  function saveClub(data, skipCloud) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
    if (!skipCloud && window.KilaiAuth && window.KilaiAuth.syncClubToFirestore) {
      window.KilaiAuth.syncClubToFirestore(data);
    }
  }

  var club = loadClub();
  var profileSearch = "";

  // Ensure logged-in student is synced into profiles on open
  if (window.KilaiAuth && window.KilaiAuth.getUser()) {
    var curUser = window.KilaiAuth.getUser();
    var authorField = document.getElementById("shoutout-author-input");
    if (authorField && !authorField.value) authorField.value = curUser.name;
    var hasUser = club.members.some(function (m) {
      return (m.email || "").toLowerCase() === curUser.email.toLowerCase();
    });
    if (!hasUser) {
      club.members.unshift({
        id: curUser.id,
        name: curUser.name,
        email: curUser.email,
        campus: curUser.campus || "Main Campus",
        year: curUser.year || "Student",
        skill: curUser.skills || "Tech & Product",
        role: "Member",
        bio: curUser.bio || "Signed in via Kilai Student Login.",
        eventsAttended: 1,
        avatarColor: curUser.avatarColor || "#ffd147",
      });
      saveClub(club);
    }
  }

  // Vibe Theme Mode Switcher
  var vibeButtons = Array.prototype.slice.call(document.querySelectorAll("[data-vibe-mode]"));
  function applyVibeMode(mode) {
    document.body.setAttribute("data-saas-vibe", mode);
    try { localStorage.setItem(VIBE_KEY, mode); } catch (e) {}
    vibeButtons.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-vibe-mode") === mode);
    });
  }
  try {
    var savedVibe = localStorage.getItem(VIBE_KEY);
    if (savedVibe) applyVibeMode(savedVibe);
  } catch (e) {}
  vibeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyVibeMode(btn.getAttribute("data-vibe-mode"));
    });
  });

  // Top SaaS Menu Bar Tabs
  var tabBtns = Array.prototype.slice.call(document.querySelectorAll("[data-saas-tab]"));
  var views = {
    dashboard: document.getElementById("view-dashboard"),
    profiles: document.getElementById("view-profiles"),
    events: document.getElementById("view-events"),
    tasks: document.getElementById("view-tasks"),
    shoutouts: document.getElementById("view-shoutouts"),
  };

  function switchTab(tabName) {
    tabBtns.forEach(function (btn) {
      var active = btn.getAttribute("data-saas-tab") === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    Object.keys(views).forEach(function (k) {
      if (views[k]) views[k].hidden = k !== tabName;
    });
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.getAttribute("data-saas-tab"));
    });
  });

  document.querySelectorAll("[data-jump-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.getAttribute("data-jump-tab"));
    });
  });

  function initials(name) {
    return (name || "K")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (p) { return p.charAt(0).toUpperCase(); })
      .join("") || "K";
  }

  // Modal Refs
  var modal = document.getElementById("student-profile-modal");
  var modalTitle = document.getElementById("profile-modal-title");
  var closeModalBtn = document.getElementById("close-profile-modal");
  var profileForm = document.getElementById("student-profile-form");
  var deleteProfileBtn = document.getElementById("delete-profile-btn");

  function openProfileModal(member) {
    if (!modal) return;
    var isNew = !member;
    modalTitle.textContent = isNew ? "Add Student Profile" : member.name + " — Profile";
    document.getElementById("edit-profile-id").value = isNew ? "" : member.id;
    document.getElementById("edit-profile-name").value = isNew ? "" : (member.name || "");
    document.getElementById("edit-profile-email").value = isNew ? "" : (member.email || "");
    document.getElementById("edit-profile-campus").value = isNew ? "" : (member.campus || "");
    document.getElementById("edit-profile-year").value = isNew ? "" : (member.year || "");
    document.getElementById("edit-profile-skill").value = isNew ? "" : (member.skill || "");
    document.getElementById("edit-profile-role").value = isNew ? "Member" : (member.role || "Member");
    document.getElementById("edit-profile-bio").value = isNew ? "" : (member.bio || "");
    if (deleteProfileBtn) deleteProfileBtn.style.display = isNew ? "none" : "inline-block";
    modal.hidden = false;
  }

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener("click", function () { modal.hidden = true; });
  }
  var openNewBtn = document.getElementById("open-new-profile-btn");
  if (openNewBtn) {
    openNewBtn.addEventListener("click", function () { openProfileModal(null); });
  }

  if (profileForm) {
    profileForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var idVal = document.getElementById("edit-profile-id").value;
      var payload = {
        name: document.getElementById("edit-profile-name").value.trim(),
        email: document.getElementById("edit-profile-email").value.trim(),
        campus: document.getElementById("edit-profile-campus").value.trim(),
        year: document.getElementById("edit-profile-year").value.trim(),
        skill: document.getElementById("edit-profile-skill").value.trim(),
        role: document.getElementById("edit-profile-role").value,
        bio: document.getElementById("edit-profile-bio").value.trim(),
      };
      if (!payload.name || !payload.campus || !payload.skill) return;

      if (idVal) {
        for (var i = 0; i < club.members.length; i++) {
          if (club.members[i].id === idVal) {
            Object.keys(payload).forEach(function (k) { club.members[i][k] = payload[k]; });
            var curU = window.KilaiAuth ? window.KilaiAuth.getUser() : null;
            if (curU && club.members[i].email && curU.email.toLowerCase() === club.members[i].email.toLowerCase()) {
              window.KilaiAuth.saveUser({
                id: curU.id,
                name: payload.name,
                email: payload.email || curU.email,
                campus: payload.campus,
                year: payload.year,
                skills: payload.skill,
                bio: payload.bio,
                role: payload.role,
                photoURL: curU.photoURL || "",
                avatarColor: curU.avatarColor || "",
                provider: curU.provider || "google",
                profileCompleted: true,
              });
            }
            break;
          }
        }
      } else {
        payload.id = "m-" + Date.now();
        payload.eventsAttended = 0;
        payload.avatarColor = AVATAR_COLORS[club.members.length % AVATAR_COLORS.length];
        club.members.unshift(payload);
      }
      saveClub(club);
      modal.hidden = true;
      renderAll();
    });
  }

  if (deleteProfileBtn) {
    deleteProfileBtn.addEventListener("click", function () {
      var idVal = document.getElementById("edit-profile-id").value;
      if (!idVal) return;
      club.members = club.members.filter(function (m) { return m.id !== idVal; });
      saveClub(club);
      modal.hidden = true;
      renderAll();
    });
  }

  function renderAll() {
    var loggedUser = window.KilaiAuth ? window.KilaiAuth.getUser() : null;
    var totalRsvps = club.events.reduce(function (s, ev) { return s + (ev.rsvps || 0); }, 0);
    var openTasks = club.tasks.filter(function (t) { return !t.done; }).length;

    document.getElementById("stat-members").textContent = String(club.members.length);
    document.getElementById("stat-events").textContent = String(club.events.length);
    document.getElementById("stat-rsvps").textContent = String(totalRsvps);
    document.getElementById("stat-tasks").textContent = String(openTasks);

    document.getElementById("events-count").textContent = club.events.length + " Events";
    document.getElementById("tasks-count").textContent = club.tasks.length + " Tasks";
    document.getElementById("shoutouts-count").textContent = (club.shoutouts || []).length + " Posts";

    // Dashboard previews
    var dashProfiles = document.getElementById("dash-profiles-preview");
    if (dashProfiles) {
      dashProfiles.innerHTML = "";
      club.members.slice(0, 3).forEach(function (m) {
        var li = document.createElement("li");
        li.className = "saas-list-card";
        var info = document.createElement("div");
        info.className = "saas-list-info";
        var st = document.createElement("strong");
        st.textContent = m.name + " · " + m.role;
        var sp = document.createElement("span");
        sp.textContent = (m.campus || "Campus") + " · " + m.skill;
        info.appendChild(st);
        info.appendChild(sp);

        var openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "saas-pill-action is-highlight";
        openBtn.textContent = "Profile";
        openBtn.addEventListener("click", function () { openProfileModal(m); });

        li.appendChild(info);
        li.appendChild(openBtn);
        dashProfiles.appendChild(li);
      });
    }

    var dashEvents = document.getElementById("dash-events-preview");
    if (dashEvents) {
      dashEvents.innerHTML = "";
      club.events.slice(0, 3).forEach(function (ev) {
        var li = document.createElement("li");
        li.className = "saas-list-card";
        var info = document.createElement("div");
        info.className = "saas-list-info";
        var st = document.createElement("strong");
        st.textContent = ev.title;
        var sp = document.createElement("span");
        sp.textContent = ev.date + " · " + (ev.rsvps || 0) + " going";
        info.appendChild(st);
        info.appendChild(sp);
        li.appendChild(info);
        dashEvents.appendChild(li);
      });
    }

    // Full Student Profiles Grid
    var profilesGrid = document.getElementById("profiles-grid");
    if (profilesGrid) {
      profilesGrid.innerHTML = "";
      var q = profileSearch.trim().toLowerCase();
      var list = club.members.filter(function (m) {
        if (!q) return true;
        return (
          (m.name || "").toLowerCase().indexOf(q) !== -1 ||
          (m.skill || "").toLowerCase().indexOf(q) !== -1 ||
          (m.campus || "").toLowerCase().indexOf(q) !== -1
        );
      });

      list.forEach(function (m) {
        var card = document.createElement("article");
        card.className = "student-profile-card";
        var isMe = loggedUser && m.email && loggedUser.email.toLowerCase() === m.email.toLowerCase();

        var top = document.createElement("div");
        top.className = "student-profile-top";
        var av = document.createElement("div");
        av.className = "student-profile-avatar";
        av.style.backgroundColor = m.avatarColor || "#ffd147";
        av.textContent = initials(m.name);

        var titleBox = document.createElement("div");
        var h3 = document.createElement("h3");
        h3.className = "student-profile-name";
        h3.textContent = m.name + " ";
        if (isMe) {
          var badge = document.createElement("span");
          badge.className = "you-pill";
          badge.textContent = "YOU";
          h3.appendChild(badge);
        }
        var meta = document.createElement("p");
        meta.className = "student-profile-meta";
        meta.textContent = (m.campus || "Campus") + (m.year ? " · " + m.year : "");
        titleBox.appendChild(h3);
        titleBox.appendChild(meta);
        top.appendChild(av);
        top.appendChild(titleBox);

        var bio = document.createElement("p");
        bio.className = "student-profile-bio";
        bio.textContent = m.bio || "Building connections in the Kilai Student Network.";

        var tags = document.createElement("div");
        tags.className = "student-tags-row";
        var roleChip = document.createElement("span");
        roleChip.className = "student-role-chip";
        roleChip.textContent = m.role;
        tags.appendChild(roleChip);
        (m.skill || "").split(",").filter(Boolean).slice(0, 3).forEach(function (sk) {
          var chip = document.createElement("span");
          chip.className = "student-skill-chip";
          chip.textContent = sk.trim();
          tags.appendChild(chip);
        });

        var foot = document.createElement("div");
        foot.className = "student-profile-foot";
        var att = document.createElement("span");
        att.className = "student-profile-meta";
        att.textContent = (m.eventsAttended || 0) + " events";
        var editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "saas-pill-action is-highlight";
        editBtn.textContent = "View / Edit Profile";
        editBtn.addEventListener("click", function () { openProfileModal(m); });
        foot.appendChild(att);
        foot.appendChild(editBtn);

        card.appendChild(top);
        card.appendChild(bio);
        card.appendChild(tags);
        card.appendChild(foot);
        profilesGrid.appendChild(card);
      });
    }

    // Events List
    var eventsList = document.getElementById("club-events-list");
    if (eventsList) {
      eventsList.innerHTML = "";
      club.events.forEach(function (ev) {
        var li = document.createElement("li");
        li.className = "saas-list-card" + (ev.done ? " is-done" : "");
        var info = document.createElement("div");
        info.className = "saas-list-info";
        var st = document.createElement("strong");
        st.textContent = ev.title;
        var sp = document.createElement("span");
        sp.textContent = ev.date + " · " + ev.location + " · " + (ev.rsvps || 0) + " going";
        info.appendChild(st);
        info.appendChild(sp);

        var btns = document.createElement("div");
        btns.className = "saas-list-btns";
        var rsvp = document.createElement("button");
        rsvp.type = "button";
        rsvp.className = "saas-pill-action is-highlight";
        rsvp.textContent = "+1 RSVP";
        rsvp.addEventListener("click", function () {
          ev.rsvps = (ev.rsvps || 0) + 1;
          saveClub(club);
          renderAll();
        });
        var done = document.createElement("button");
        done.type = "button";
        done.className = "saas-pill-action";
        done.textContent = ev.done ? "Reopen" : "Done";
        done.addEventListener("click", function () {
          ev.done = !ev.done;
          saveClub(club);
          renderAll();
        });
        var del = document.createElement("button");
        del.type = "button";
        del.className = "saas-pill-action is-danger";
        del.textContent = "Remove";
        del.addEventListener("click", function () {
          club.events = club.events.filter(function (x) { return x.id !== ev.id; });
          saveClub(club);
          renderAll();
        });
        btns.appendChild(rsvp);
        btns.appendChild(done);
        btns.appendChild(del);
        li.appendChild(info);
        li.appendChild(btns);
        eventsList.appendChild(li);
      });
    }

    // Tasks List
    var tasksList = document.getElementById("club-tasks-list");
    if (tasksList) {
      tasksList.innerHTML = "";
      club.tasks.forEach(function (tk) {
        var li = document.createElement("li");
        li.className = "saas-list-card" + (tk.done ? " is-done" : "");
        var info = document.createElement("div");
        info.className = "saas-list-info";
        var st = document.createElement("strong");
        st.textContent = tk.text;
        info.appendChild(st);

        var btns = document.createElement("div");
        btns.className = "saas-list-btns";
        var tog = document.createElement("button");
        tog.type = "button";
        tog.className = "saas-pill-action is-highlight";
        tog.textContent = tk.done ? "Undo" : "Done ✓";
        tog.addEventListener("click", function () {
          tk.done = !tk.done;
          saveClub(club);
          renderAll();
        });
        var del = document.createElement("button");
        del.type = "button";
        del.className = "saas-pill-action is-danger";
        del.textContent = "Remove";
        del.addEventListener("click", function () {
          club.tasks = club.tasks.filter(function (x) { return x.id !== tk.id; });
          saveClub(club);
          renderAll();
        });
        btns.appendChild(tog);
        btns.appendChild(del);
        li.appendChild(info);
        li.appendChild(btns);
        tasksList.appendChild(li);
      });
    }

    // Shoutouts List
    var shoutoutsList = document.getElementById("club-shoutouts-list");
    if (shoutoutsList) {
      shoutoutsList.innerHTML = "";
      (club.shoutouts || []).forEach(function (sh) {
        var li = document.createElement("li");
        li.className = "saas-list-card";
        var info = document.createElement("div");
        info.className = "saas-list-info";
        var st = document.createElement("strong");
        st.textContent = sh.author;
        var sp = document.createElement("span");
        sp.textContent = sh.text;
        info.appendChild(st);
        info.appendChild(sp);

        var del = document.createElement("button");
        del.type = "button";
        del.className = "saas-pill-action is-danger";
        del.textContent = "Delete";
        del.addEventListener("click", function () {
          club.shoutouts = club.shoutouts.filter(function (x) { return x.id !== sh.id; });
          saveClub(club);
          renderAll();
        });
        li.appendChild(info);
        li.appendChild(del);
        shoutoutsList.appendChild(li);
      });
    }
  }

  var searchInput = document.getElementById("profile-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      profileSearch = searchInput.value;
      renderAll();
    });
  }

  var resetBtn = document.getElementById("reset-clubs-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      club = cloneDefault();
      saveClub(club);
      renderAll();
    });
  }

  var addEventForm = document.getElementById("add-event-form");
  if (addEventForm) {
    addEventForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var title = document.getElementById("event-title-input").value.trim();
      var date = document.getElementById("event-date-input").value;
      var loc = document.getElementById("event-loc-input").value.trim();
      if (!title || !date || !loc) return;
      club.events.unshift({ id: "e-" + Date.now(), title: title, date: date, location: loc, rsvps: 1, done: false });
      saveClub(club);
      addEventForm.reset();
      renderAll();
    });
  }

  var addTaskForm = document.getElementById("add-task-form");
  if (addTaskForm) {
    addTaskForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = document.getElementById("task-text-input").value.trim();
      if (!text) return;
      club.tasks.unshift({ id: "t-" + Date.now(), text: text, done: false });
      saveClub(club);
      addTaskForm.reset();
      renderAll();
    });
  }

  var addShoutoutForm = document.getElementById("add-shoutout-form");
  if (addShoutoutForm) {
    addShoutoutForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var author = document.getElementById("shoutout-author-input").value.trim();
      var msg = document.getElementById("shoutout-msg-input").value.trim();
      if (!author || !msg) return;
      club.shoutouts = club.shoutouts || [];
      club.shoutouts.unshift({ id: "s-" + Date.now(), author: author, text: msg });
      saveClub(club);
      addShoutoutForm.reset();
      renderAll();
    });
  }

  var syncBadge = document.getElementById("cloud-sync-badge");
  document.addEventListener("kilai:cloud-status", function (e) {
    if (!syncBadge || !e.detail) return;
    var st = e.detail.state;
    if (st === "synced") {
      syncBadge.textContent = "Firebase Synced ✓";
      syncBadge.style.backgroundColor = "#38d3b3";
    } else if (st === "local") {
      syncBadge.textContent = "Local Mode (Sign in for Cloud)";
      syncBadge.style.backgroundColor = "#ffd147";
    } else {
      syncBadge.textContent = "Firestore: " + (e.detail.detail || "Check DB/Rules");
      syncBadge.style.backgroundColor = "#ff6b4a";
    }
  });

  document.addEventListener("kilai:auth-changed", renderAll);
  renderAll();

  // Pull shared Kilai Club doc + real signed-in students from Cloud Firestore
  function pullFromCloud() {
    if (!window.KilaiAuth) return;
    if (window.KilaiAuth.fetchClubFromFirestore) {
      window.KilaiAuth.fetchClubFromFirestore().then(function (remoteClub) {
        if (remoteClub) {
          if (Array.isArray(remoteClub.members) && remoteClub.members.length) club.members = remoteClub.members;
          if (Array.isArray(remoteClub.events)) club.events = remoteClub.events;
          if (Array.isArray(remoteClub.tasks)) club.tasks = remoteClub.tasks;
          if (Array.isArray(remoteClub.shoutouts)) club.shoutouts = remoteClub.shoutouts;
          saveClub(club, true);
          renderAll();
        }
      });
    }
    if (window.KilaiAuth.fetchAllStudents) {
      window.KilaiAuth.fetchAllStudents().then(function (remoteStudents) {
        if (!remoteStudents || !remoteStudents.length) return;
        var changed = false;
        remoteStudents.forEach(function (rs) {
          var idx = -1;
          for (var i = 0; i < club.members.length; i++) {
            if ((club.members[i].email || "").toLowerCase() === (rs.email || "").toLowerCase() && rs.email) {
              idx = i;
              break;
            }
          }
          if (idx === -1) {
            club.members.unshift(rs);
            changed = true;
          }
        });
        if (changed) {
          saveClub(club, true);
          renderAll();
        }
      });
    }
  }

  if (typeof firebase !== "undefined" && firebase.apps && firebase.apps.length) {
    firebase.auth().onAuthStateChanged(function (fbUser) {
      if (fbUser) {
        pullFromCloud();
      } else if (syncBadge) {
        syncBadge.textContent = "Local Mode (Sign in for Cloud)";
        syncBadge.style.backgroundColor = "#ffd147";
      }
    });
  }
})();
