(function () {
  var AUTH_KEY = "kilai_student_auth_v1";
  var CLUB_KEY = "kilai_club_portal_v2";
  var AVATAR_COLORS = ["#ffd147", "#ff6b4a", "#38d3b3", "#57b8ff", "#b490ff"];

  function hasFirebaseAuth() {
    return typeof firebase !== "undefined" && firebase.apps && firebase.apps.length && typeof firebase.auth === "function";
  }

  function hasFirestore() {
    return typeof firebase !== "undefined" && firebase.apps && firebase.apps.length && typeof firebase.firestore === "function";
  }

  function pickColor(seed) {
    var code = 0;
    for (var i = 0; i < (seed || "").length; i++) code += seed.charCodeAt(i);
    return AVATAR_COLORS[code % AVATAR_COLORS.length];
  }

  function getUser() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var u = JSON.parse(raw);
      return u && u.email ? u : null;
    } catch (e) {
      return null;
    }
  }

  function syncUserToLocalClub(user) {
    if (!user || !user.email) return;
    try {
      var raw = localStorage.getItem(CLUB_KEY);
      var club = raw ? JSON.parse(raw) : null;
      if (!club || !Array.isArray(club.members)) return;
      var existing = null;
      for (var i = 0; i < club.members.length; i++) {
        if ((club.members[i].email || "").toLowerCase() === user.email.toLowerCase()) {
          existing = club.members[i];
          break;
        }
      }
      if (existing) {
        existing.name = user.name || existing.name;
        existing.campus = user.campus || existing.campus;
        existing.year = user.year || existing.year;
        existing.skill = user.skills || existing.skill;
        existing.bio = user.bio || existing.bio;
        existing.avatarColor = user.avatarColor || existing.avatarColor;
        existing.photoURL = user.photoURL || existing.photoURL || "";
      } else {
        club.members.unshift({
          id: user.id || "stu-" + Date.now(),
          name: user.name,
          email: user.email,
          campus: user.campus || "Kilai Campus Chapter",
          year: user.year || "Student Builder",
          skill: user.skills || "Community & Product",
          role: "Member",
          bio: user.bio || "Joined Kilai Student Network.",
          eventsAttended: 1,
          avatarColor: user.avatarColor || pickColor(user.email),
          photoURL: user.photoURL || "",
        });
      }
      localStorage.setItem(CLUB_KEY, JSON.stringify(club));
    } catch (e) {}
  }

  function emitCloudStatus(state, detail) {
    document.dispatchEvent(new CustomEvent("kilai:cloud-status", {
      detail: { state: state, detail: detail || "" },
    }));
  }

  function syncUserToFirestore(user) {
    if (!hasFirestore() || !user || !user.id) return Promise.resolve();
    try {
      return firebase.firestore().collection("students").doc(user.id).set({
        id: user.id,
        name: user.name,
        email: user.email,
        campus: user.campus || "Main Campus",
        year: user.year || "Student",
        skills: user.skills || "Tech & Product",
        bio: user.bio || "Connecting people, skills, and opportunities on Kilai.",
        role: user.role || "Member",
        provider: user.provider || "email",
        photoURL: user.photoURL || "",
        avatarColor: user.avatarColor || pickColor(user.email),
        profileCompleted: !!user.profileCompleted,
        eventsAttended: typeof user.eventsAttended === "number" ? user.eventsAttended : 1,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      }, { merge: true }).then(function () {
        emitCloudStatus("synced", "Saved to Firebase");
      }).catch(function (err) {
        emitCloudStatus("error", err && err.code ? err.code : "firestore-write-failed");
      });
    } catch (e) {
      return Promise.resolve();
    }
  }

  function syncClubToFirestore(clubData) {
    if (!hasFirestore() || !clubData) return Promise.resolve();
    var fbUser = hasFirebaseAuth() ? firebase.auth().currentUser : null;
    if (!fbUser) {
      emitCloudStatus("local", "Sign in with Google for Firebase sync");
      return Promise.resolve();
    }
    try {
      return firebase.firestore().collection("clubs").doc("kilai").set({
        id: clubData.id || "kilai",
        name: clubData.name || "Kilai",
        campus: clubData.campus || "People to People • Student Chapter",
        members: clubData.members || [],
        events: clubData.events || [],
        tasks: clubData.tasks || [],
        shoutouts: clubData.shoutouts || [],
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedBy: fbUser.uid,
      }, { merge: true }).then(function () {
        emitCloudStatus("synced", "Saved to Firebase");
      }).catch(function (err) {
        emitCloudStatus("error", err && err.code ? err.code : "club-sync-failed");
      });
    } catch (e) {
      return Promise.resolve();
    }
  }

  function fetchClubFromFirestore() {
    if (!hasFirestore()) return Promise.resolve(null);
    var fbUser = hasFirebaseAuth() ? firebase.auth().currentUser : null;
    if (!fbUser) return Promise.resolve(null);
    try {
      return firebase.firestore().collection("clubs").doc("kilai").get().then(function (doc) {
        if (doc.exists) {
          emitCloudStatus("synced", "Loaded from Firebase");
          return doc.data() || null;
        }
        return null;
      }).catch(function (err) {
        emitCloudStatus("error", err && err.code ? err.code : "club-read-failed");
        return null;
      });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  function saveUser(user) {
    var normalized = {
      id: user.id || "stu-" + Date.now(),
      name: (user.name || "Kilai Student").trim(),
      email: (user.email || "").trim().toLowerCase(),
      campus: (user.campus || "Main Campus").trim(),
      year: (user.year || "Student").trim(),
      skills: (user.skills || "Tech & Product").trim(),
      bio: (user.bio || "Connecting people, skills, and opportunities on Kilai.").trim(),
      role: user.role || "Member",
      provider: user.provider || "email",
      photoURL: user.photoURL || "",
      avatarColor: user.avatarColor || pickColor(user.email || user.name),
      profileCompleted: !!user.profileCompleted,
      signedInAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(normalized));
    } catch (e) {}
    syncUserToLocalClub(normalized);
    syncUserToFirestore(normalized);
    renderAuthNavSlots();
    document.dispatchEvent(new CustomEvent("kilai:auth-changed", { detail: normalized }));
    return normalized;
  }

  function signInWithGoogle() {
    if (!hasFirebaseAuth()) {
      return Promise.reject(new Error("Firebase SDK not loaded on this page."));
    }
    var provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return firebase.auth().signInWithPopup(provider).then(function (result) {
      var u = result.user;
      var existingLocal = getUser();
      var sameEmail = existingLocal && existingLocal.email === (u.email || "").toLowerCase();
      var saved = saveUser({
        id: u.uid,
        name: u.displayName || (u.email || "Kilai Student").split("@")[0],
        email: u.email,
        photoURL: u.photoURL || "",
        provider: "google",
        campus: sameEmail ? (existingLocal.campus || "") : "",
        year: sameEmail ? (existingLocal.year || "") : "",
        skills: sameEmail ? (existingLocal.skills || "") : "",
        bio: sameEmail ? (existingLocal.bio || "") : "",
        profileCompleted: sameEmail ? !!existingLocal.profileCompleted : false,
      });
      // Background sync from Firestore without ever blocking login transition
      if (hasFirestore()) {
        firebase.firestore().collection("students").doc(u.uid).get().then(function (doc) {
          if (doc.exists) {
            var d = doc.data() || {};
            saveUser({
              id: u.uid,
              name: d.name || saved.name,
              email: d.email || saved.email,
              campus: d.campus || saved.campus,
              year: d.year || saved.year,
              skills: d.skills || saved.skills,
              bio: d.bio || saved.bio,
              role: d.role || "Member",
              photoURL: d.photoURL || saved.photoURL,
              avatarColor: d.avatarColor || "",
              provider: "google",
              profileCompleted: !!d.profileCompleted || saved.profileCompleted,
            });
          }
        }).catch(function () {});
      }
      return saved;
    });
  }

  function saveApplication(appData) {
    if (!hasFirestore()) return Promise.resolve();
    var user = getUser();
    try {
      return firebase.firestore().collection("applications").add({
        uid: user ? user.id : "",
        name: appData.name || "",
        email: appData.email || "",
        campus: appData.campus || "",
        year: appData.year || "",
        role: appData.role || "Student",
        skills: appData.skills || [],
        note: appData.note || "",
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      }).catch(function () {});
    } catch (e) {
      return Promise.resolve();
    }
  }

  function fetchAllStudents() {
    if (!hasFirestore()) return Promise.resolve([]);
    try {
      return firebase.firestore().collection("students").get().then(function (snap) {
        var list = [];
        snap.forEach(function (doc) {
          var d = doc.data() || {};
          list.push({
            id: doc.id,
            name: d.name || "Student",
            email: d.email || "",
            campus: d.campus || "Main Campus",
            year: d.year || "Student",
            skill: d.skills || "Community",
            role: d.role || "Member",
            bio: d.bio || "",
            eventsAttended: d.eventsAttended || 1,
            avatarColor: d.avatarColor || pickColor(d.email || d.name),
            photoURL: d.photoURL || "",
          });
        });
        return list;
      }).catch(function () {
        return [];
      });
    } catch (e) {
      return Promise.resolve([]);
    }
  }

  function logout() {
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch (e) {}
    if (hasFirebaseAuth()) {
      try { firebase.auth().signOut(); } catch (e) {}
    }
    renderAuthNavSlots();
    document.dispatchEvent(new CustomEvent("kilai:auth-changed", { detail: null }));
  }

  function getInitials(name) {
    return (name || "K")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (p) { return p.charAt(0).toUpperCase(); })
      .join("") || "K";
  }

  function renderAuthNavSlots() {
    var user = getUser();
    var slots = document.querySelectorAll("[data-auth-slot]");
    slots.forEach(function (slot) {
      slot.innerHTML = "";
      if (user) {
        var wrap = document.createElement("div");
        wrap.className = "auth-user-pill";

        if (user.photoURL) {
          var img = document.createElement("img");
          img.src = user.photoURL;
          img.alt = "";
          img.className = "auth-user-dot";
          img.style.objectFit = "cover";
          wrap.appendChild(img);
        } else {
          var avatar = document.createElement("span");
          avatar.className = "auth-user-dot";
          avatar.style.backgroundColor = user.avatarColor || "#ffd147";
          avatar.textContent = getInitials(user.name);
          wrap.appendChild(avatar);
        }

        var nameSpan = document.createElement("span");
        nameSpan.className = "auth-user-name";
        nameSpan.textContent = user.name.split(" ")[0];

        var outBtn = document.createElement("button");
        outBtn.type = "button";
        outBtn.className = "auth-logout-btn";
        outBtn.textContent = "Sign out";
        outBtn.addEventListener("click", function () {
          logout();
        });

        wrap.appendChild(nameSpan);
        wrap.appendChild(outBtn);
        slot.appendChild(wrap);
      } else {
        var loginLink = document.createElement("a");
        var page = window.location.pathname.split("/").pop() || "";
        var retTarget = page === "clubs.html" ? "clubs.html" : "students.html#campus-lead";
        loginLink.href = "login.html?returnTo=" + encodeURIComponent(retTarget);
        loginLink.className = "nav-pill nav-pill-login";
        loginLink.textContent = "Student Login";
        slot.appendChild(loginLink);
      }
    });
  }

  // Keep session synced when Firebase auth state restores
  if (hasFirebaseAuth()) {
    firebase.auth().onAuthStateChanged(function (fbUser) {
      if (fbUser && !getUser()) {
        saveUser({
          id: fbUser.uid,
          name: fbUser.displayName || (fbUser.email || "Kilai Student").split("@")[0],
          email: fbUser.email,
          photoURL: fbUser.photoURL || "",
          provider: "google",
        });
      }
    });
  }

  window.KilaiAuth = {
    getUser: getUser,
    saveUser: saveUser,
    signInWithGoogle: signInWithGoogle,
    saveApplication: saveApplication,
    fetchAllStudents: fetchAllStudents,
    syncClubToFirestore: syncClubToFirestore,
    fetchClubFromFirestore: fetchClubFromFirestore,
    logout: logout,
    getInitials: getInitials,
    renderAuthNavSlots: renderAuthNavSlots,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAuthNavSlots);
  } else {
    renderAuthNavSlots();
  }
})();
