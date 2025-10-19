// === USERS DATA ===
const users = [
  { id: 1, name: "Zohaib", avatar: "https://i.pravatar.cc/150?img=1" },
  { id: 2, name: "Ali", avatar: "https://i.pravatar.cc/150?img=2" },
  { id: 3, name: "Ahmed", avatar: "https://i.pravatar.cc/150?img=3" },
  { id: 4, name: "Muhaamad", avatar: "https://i.pravatar.cc/150?img=4" },
  { id: 5, name: "Hina", avatar: "https://i.pravatar.cc/150?img=5" },
  { id: 6, name: "Usman", avatar: "https://i.pravatar.cc/150?img=6" },
];

function getRequests() {
  return JSON.parse(localStorage.getItem("friendRequests")) || [];
}

function saveRequests(reqs) {
  localStorage.setItem("friendRequests", JSON.stringify(reqs));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location = "login.html";
}

const loginUsers = document.getElementById("loginUsers");
if (loginUsers) {
  users.forEach(u => {
    const div = document.createElement("div");
    div.className = "user-card";
    div.innerHTML = `
      <img src="${u.avatar}">
      <h3>${u.name}</h3>
      <button onclick="login(${u.id})">Login</button>
    `;
    loginUsers.appendChild(div);
  });
}

function login(id) {
  const user = users.find(u => u.id === id);
  setCurrentUser(user);
  window.location = "index.html";
}

const userList = document.getElementById("userList");
const friendsList = document.getElementById("friendsList");
const badge = document.getElementById("notificationBadge");
const currentUserSpan = document.getElementById("currentUser");

if (currentUserSpan && getCurrentUser()) {
  currentUserSpan.innerHTML = `
    <img src="${getCurrentUser().avatar}" width="30" height="30" style="border-radius:50%; vertical-align:middle; margin-right:8px;">
    ${getCurrentUser().name}
  `;
}

if (userList) renderDashboard();

function renderDashboard() {
  const currentUser = getCurrentUser();
  if (!currentUser) return (window.location = "login.html");

  let requests = getRequests();
  userList.innerHTML = "";
  friendsList.innerHTML = "";

  const friends = requests
    .filter(
      r =>
        (r.senderId === currentUser.id || r.receiverId === currentUser.id) &&
        r.status === "accepted"
    )
    .map(r => (r.senderId === currentUser.id ? r.receiverId : r.senderId));

  users.forEach(u => {
    if (u.id === currentUser.id) return;
    const card = document.createElement("div");
    card.className = "user-card";

    const req = requests.find(
      r =>
        (r.senderId === currentUser.id && r.receiverId === u.id) ||
        (r.receiverId === currentUser.id && r.senderId === u.id)
    );

    let btnText = "Add Friend";
    let btnClass = "add-btn";
    let disabled = false;

    if (req) {
      if (req.status === "pending") {
        if (req.senderId === currentUser.id) {
          btnText = "Cancel Request";
          btnClass = "cancel-btn";
        } else {
          btnText = "Requested";
          btnClass = "friend-btn";
          disabled = true;
        }
      } else if (req.status === "accepted") {
        btnText = "Friends";
        btnClass = "friend-btn";
        disabled = true;
      }
    }

    card.innerHTML = `
      <img src="${u.avatar}">
      <h3>${u.name}</h3>
      <button class="${btnClass}" ${disabled ? "disabled" : ""} onclick="handleRequest(${u.id})">${btnText}</button>
    `;

    if (friends.includes(u.id)) {
      friendsList.appendChild(card.cloneNode(true));
    } else {
      userList.appendChild(card);
    }
  });

  updateBadge();
}

function handleRequest(userId) {
  const currentUser = getCurrentUser();
  let requests = getRequests();

  const idx = requests.findIndex(
    r =>
      (r.senderId === currentUser.id && r.receiverId === userId) ||
      (r.receiverId === currentUser.id && r.senderId === userId)
  );

  if (idx === -1) {
    requests.push({ senderId: currentUser.id, receiverId: userId, status: "pending" });
  } else {
    requests.splice(idx, 1);
  }

  saveRequests(requests);
  renderDashboard();
}

const receivedDiv = document.getElementById("receivedRequests");
const sentDiv = document.getElementById("sentRequests");

if (receivedDiv && sentDiv) renderRequests();

function renderRequests() {
  const currentUser = getCurrentUser();
  if (!currentUser) return (window.location = "login.html");

  let requests = getRequests();
  receivedDiv.innerHTML = "";
  sentDiv.innerHTML = "";

  const received = requests.filter(r => r.receiverId === currentUser.id && r.status === "pending");
  const sent = requests.filter(r => r.senderId === currentUser.id && r.status === "pending");

  if (received.length === 0) receivedDiv.innerHTML = "<p>No received requests</p>";
  if (sent.length === 0) sentDiv.innerHTML = "<p>No sent requests</p>";

  received.forEach(r => {
    const sender = users.find(u => u.id === r.senderId);
    const div = document.createElement("div");
    div.className = "user-card";
    div.innerHTML = `
      <img src="${sender.avatar}">
      <h3>${sender.name}</h3>
      <button class="accept-btn" onclick="acceptRequest(${r.senderId})">Accept</button>
      <button class="decline-btn" onclick="declineRequest(${r.senderId})">Decline</button>
    `;
    receivedDiv.appendChild(div);
  });

  sent.forEach(r => {
    const receiver = users.find(u => u.id === r.receiverId);
    const div = document.createElement("div");
    div.className = "user-card";
    div.innerHTML = `
      <img src="${receiver.avatar}">
      <h3>${receiver.name}</h3>
      <button class="cancel-btn" onclick="cancelRequest(${r.receiverId})">Cancel</button>
    `;
    sentDiv.appendChild(div);
  });

  updateBadge();
}

function acceptRequest(senderId) {
  let requests = getRequests();
  const currentUser = getCurrentUser();
  const idx = requests.findIndex(
    r => r.senderId === senderId && r.receiverId === currentUser.id
  );
  if (idx !== -1) {
    requests[idx].status = "accepted";
    saveRequests(requests);
    renderRequests();
  }
}

function declineRequest(senderId) {
  let requests = getRequests();
  const currentUser = getCurrentUser();
  requests = requests.filter(
    r => !(r.senderId === senderId && r.receiverId === currentUser.id)
  );
  saveRequests(requests);
  renderRequests();
}

function cancelRequest(receiverId) {
  let requests = getRequests();
  const currentUser = getCurrentUser();
  requests = requests.filter(
    r => !(r.senderId === currentUser.id && r.receiverId === receiverId)
  );
  saveRequests(requests);
  renderRequests();
}

function updateBadge() {
  const currentUser = getCurrentUser();
  if (!badge || !currentUser) return;

  const count = getRequests().filter(
    r => r.receiverId === currentUser.id && r.status === "pending"
  ).length;

  badge.style.display = count > 0 ? "inline-block" : "none";
  badge.textContent = count;
}