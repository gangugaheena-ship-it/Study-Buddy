// ===== Sections =====
const landingPage = document.getElementById('landingPage');
const loginPage = document.getElementById('loginPage');
const registerPage = document.getElementById('registerPage');
const homePage = document.getElementById('homePage');

// Buttons / links
const goToLogin = document.getElementById('goToLogin');
const goToRegister = document.getElementById('goToRegister');
const backToLogin = document.getElementById('backToLogin');

// Forms
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Profile elements
const profileBtn = document.getElementById('profileBtn');
const profilePanel = document.getElementById('profilePanel');
const userNameDisplay = document.getElementById('userName');
const profileName = document.getElementById('profileName');
const profilePoints = document.getElementById('profilePoints');
const profileLevel = document.getElementById('profileLevel');
const profileStreak = document.getElementById('profileStreak');
const logoutBtn = document.getElementById('logoutBtn');

// Tasks
const taskListEl = document.getElementById('taskList');
const addTaskBtn = document.getElementById('addTaskBtn');

// Calendar & Puzzle
const calendarEl = document.getElementById('calendar');
const puzzleEl = document.getElementById('puzzleGame');

// Users
let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// ===== Landing → Login =====
goToLogin.addEventListener('click', () => {
  landingPage.classList.remove('active');
  loginPage.classList.add('active');
});

// Login/Register toggle
goToRegister.addEventListener('click', () => {
  loginPage.classList.remove('active');
  registerPage.classList.add('active');
});
backToLogin.addEventListener('click', () => {
  registerPage.classList.remove('active');
  loginPage.classList.add('active');
});

// ===== Register =====
registerForm.addEventListener('submit', e=>{
  e.preventDefault();
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  if(!username || !password){ alert("Enter username & password"); return; }
  if(users.some(u=>u.username===username)){ alert("Username exists"); return; }
  const newUser = {username,password,points:0,level:'Beginner',streak:0,tasks:[],completed:[]};
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  alert("Registered! Login now.");
  registerForm.reset();
  registerPage.classList.remove('active');
  loginPage.classList.add('active');
});

// ===== Login =====
loginForm.addEventListener('submit', e=>{
  e.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const user = users.find(u=>u.username===username && u.password===password);
  if(user){
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    loginPage.classList.remove('active');
    homePage.classList.add('active');
    displayProfileInfo();
    renderTasks();
    generateCalendar();
    initPuzzle();
    updateGamification();
  }else{ alert("Invalid credentials!"); }
});

// Logout
logoutBtn.addEventListener('click', ()=>{
  currentUser=null;
  localStorage.removeItem('currentUser');
  homePage.classList.remove('active');
  loginPage.classList.add('active');
});

// Profile Toggle
profileBtn.addEventListener('click', ()=>{
  profilePanel.style.display = profilePanel.style.display==='block'?'none':'block';
});

// Display Profile Info
function displayProfileInfo(){
  if(currentUser){
    userNameDisplay.textContent = currentUser.username;
    profileName.textContent = currentUser.username;
    profilePoints.textContent = currentUser.points;
    profileLevel.textContent = currentUser.level;
    profileStreak.textContent = currentUser.streak;
  }
}

// ===== Tasks =====
addTaskBtn.addEventListener('click', () => {
  const task = prompt("Enter your task:");
  if (task && task.trim() !== "") {
    const today = new Date().getDate(); // Simple day number for "today"
    if(!currentUser.tasks) currentUser.tasks = [];
    currentUser.tasks.push({ day: today, task: task.trim() });
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    alert(`Task added for today!`);
    renderTasks(); 
  } else { alert("Task cannot be empty!"); }
});

function renderTasks(){
  taskListEl.innerHTML='';
  if(currentUser.tasks && currentUser.tasks.length>0){
    currentUser.tasks.forEach((t,index)=>{
      const div = document.createElement('div');
      div.className='task-card';
      div.innerHTML = `<span>Day ${t.day}: ${t.task}</span> <button onclick="completeTask(${index})">Done</button>`;
      taskListEl.appendChild(div);
    });
  }else taskListEl.innerHTML='<p>No tasks for today yet!</p>';
}

function completeTask(index){
  if(!currentUser.completed) currentUser.completed=[];
  currentUser.completed.push(currentUser.tasks[index]);
  currentUser.tasks.splice(index,1);

  // Add points + streak
  currentUser.points = (currentUser.points || 0) + 10;
  currentUser.streak = (currentUser.streak || 0) + 1;

  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  renderTasks();
  updateGamification();
  alert('Task completed! +10 points');
}

// ===== Calendar =====
function generateCalendar(){
  calendarEl.innerHTML='';
  for(let i=1;i<=30;i++){
    const day = document.createElement('div');
    day.textContent=i;
    day.addEventListener('click', ()=>{
      const task = prompt(`Add task for day ${i}:`);
      if(task){
        if(!currentUser.tasks) currentUser.tasks=[];
        currentUser.tasks.push({day:i,task});
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        alert(`Task added for day ${i}`);
        renderTasks();
      }
    });
    calendarEl.appendChild(day);
  }
}

// ===== Dashboard =====
const dashboardLink = document.getElementById('dashboardLink');
const dashboardSection = document.getElementById('dashboardSection');

dashboardLink.addEventListener('click', () => {
  document.getElementById('homeSection').style.display = 'none';
  dashboardSection.style.display = 'block';
});
const homeLink = document.getElementById('homeLink');
homeLink.addEventListener('click', () => {
  dashboardSection.style.display = 'none';
  document.getElementById('homeSection').style.display = 'block';
});

// ===== Gamification =====
  function updateGamification(){
  if(!currentUser) return;

  let points = currentUser.points || 0;
  let level = 'Beginner';
  if(points>=50 && points<100) level='Intermediate';
  else if(points>=100) level='Advanced';
  currentUser.level = level;

  let streak = currentUser.streak || 0;

  let badges=[];
  if(points>=200) badges.push('Gold');
  else if(points>=100) badges.push('Silver');
  else if(points>=50) badges.push('Bronze');
  if(badges.length===0) badges.push('No badges yet');

  localStorage.setItem('currentUser', JSON.stringify(currentUser));

  // Update dashboard elements
  document.getElementById('dashPoints').textContent = points;
  document.getElementById('dashLevel').textContent = level;
  document.getElementById('dashStreak').textContent = streak;

  // Animate progress bars
  let pointsPercent = Math.min(points, 100);
  document.getElementById('pointsBar').style.width = pointsPercent + '%';
  let streakPercent = Math.min(streak*10, 100);
  document.getElementById('streakBar').style.width = streakPercent + '%';

  // Badges display
  const badgesDiv = document.getElementById('dashBadges');
  badgesDiv.innerHTML = '';
  badges.forEach(b => {
    const span = document.createElement('span');
    span.textContent = b;
    span.className = b;
    badgesDiv.appendChild(span);
  });

  // Profile panel badges
  const profileBadges = document.getElementById('profileBadges');
  profileBadges.innerHTML = '';
  badges.forEach(b => {
    const span = document.createElement('span');
    span.textContent = b;
    span.className = b;
    profileBadges.appendChild(span);
  });

  displayProfileInfo();
}

// ===== Sliding Puzzle Game (only points on solve) =====
let tiles = [], empty=[2,2];

function initPuzzle(){
  tiles=[];
  puzzleEl.innerHTML='';
  let numbers=[1,2,3,4,5,6,7,8,''];

  do { numbers.sort(()=>Math.random()-0.5); } while(isSolved(numbers));

  numbers.forEach((num,i)=>{
    const tile=document.createElement('div');
    tile.className='tile';
    tile.textContent=num;
    tile.dataset.index=i;
    tile.addEventListener('click', ()=>moveTile(i));
    puzzleEl.appendChild(tile);
    tiles.push(tile);

    if(num==='') empty=[Math.floor(i/3), i%3];
  });
}

function moveTile(i){
  const row=Math.floor(i/3);
  const col=i%3;
  if((Math.abs(row-empty[0])===1 && col===empty[1]) || (Math.abs(col-empty[1])===1 && row===empty[0])){
    tiles[empty[0]*3+empty[1]].textContent=tiles[i].textContent;
    tiles[i].textContent='';
    empty=[row,col];

    checkPuzzleSolved();
  }
}

function checkPuzzleSolved(){
  const numbers = tiles.map(t=>t.textContent===''?'':parseInt(t.textContent));
  if(isSolved(numbers)){
    alert("🎉 Puzzle solved! +50 points");
    currentUser.points = (currentUser.points||0) + 50;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateGamification();
    initPuzzle(); // reset puzzle
  }
}

function isSolved(numbers){
  const goal=[1,2,3,4,5,6,7,8,''];
  for(let i=0;i<goal.length;i++){
    if(numbers[i]!==goal[i]) return false;
  }
  return true;
}

// On load check
window.addEventListener('load', ()=>{
  if(currentUser){
    landingPage.classList.remove('active');
    loginPage.classList.remove('active');
    homePage.classList.add('active');
    displayProfileInfo();
    renderTasks();
    generateCalendar();
    initPuzzle();
    updateGamification();
  }
});