/* Firebase Web SDK (Compat CDN) Initialization for Kilai Club */
(function () {
  var firebaseConfig = {
    apiKey: "AIzaSyAb6cQc1yO-GKQz1qq2GWjsqM2l9PZxKP8",
    authDomain: "clubmanger-c6b3d.firebaseapp.com",
    projectId: "clubmanger-c6b3d",
    storageBucket: "clubmanger-c6b3d.firebasestorage.app",
    messagingSenderId: "258610661099",
    appId: "1:258610661099:web:0e06076a57493339cfe0ae",
    measurementId: "G-P1HP157G51",
  };

  if (typeof firebase !== "undefined" && !firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  window.KILAI_FIREBASE_CONFIG = firebaseConfig;
})();
