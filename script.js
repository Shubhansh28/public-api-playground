// Utilities for toggling loading state
function showLoader(loaderId, elementIdsToHide) {
    document.getElementById(loaderId).style.display = 'block';
    elementIdsToHide.forEach(id => {
        const el = document.getElementById(id);
        if(el) el.style.display = 'none';
    });
}

function hideLoader(loaderId, elementIdsToShow, displayType = 'block') {
    document.getElementById(loaderId).style.display = 'none';
    elementIdsToShow.forEach(id => {
        const el = document.getElementById(id);
        if(el) {
            if(id === 'joke-punchline') {
                el.style.animation = 'none';
                el.offsetHeight; 
                el.style.animation = null; 
            }
            if(id === 'dog-grid') {
                el.style.display = 'grid'; // special layout for dog grid
            } else {
                el.style.display = displayType;
            }
        }
    });
}

// Fullscreen Nav Section switcher
function showSection(sectionId) {
    document.querySelectorAll('.api-section').forEach(sec => {
        sec.classList.remove('active-section');
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    document.getElementById(sectionId).classList.add('active-section');
    document.getElementById('btn-' + sectionId).classList.add('active');
}

// 1. Dog API (Updated for 1 or 6 dogs)
async function fetchDogs(count = 1) {
    const gridEl = document.getElementById('dog-grid');
    gridEl.innerHTML = ''; // clear previous
    showLoader('dog-loader', ['dog-grid']);
    
    try {
        const response = await fetch(`https://dog.ceo/api/breeds/image/random/${count}`);
        const data = await response.json();
        
        // Ensure urls is an array
        const urls = Array.isArray(data.message) ? data.message : [data.message];
        
        urls.forEach(imageUrl => {
            // Extract breed from URL
            const parts = imageUrl.split('/');
            const breedIndex = parts.indexOf('breeds') + 1;
            let breed = parts[breedIndex];
            
            if (breed) {
                breed = breed.split('-').reverse().join(' ').replace(/\b\w/g, l => l.toUpperCase());
            } else {
                breed = "Unknown Breed";
            }
            
            // Create item wrapper
            const item = document.createElement('div');
            item.className = 'dog-item';
            
            const img = document.createElement('img');
            img.src = imageUrl;
            img.alt = breed;
            
            const overlay = document.createElement('span');
            overlay.className = 'breed-overlay';
            overlay.textContent = breed;
            
            item.appendChild(img);
            item.appendChild(overlay);
            gridEl.appendChild(item);
        });
        
        hideLoader('dog-loader', ['dog-grid']);

    } catch (error) {
        console.error("Error fetching dogs:", error);
        gridEl.innerHTML = '<p style="color:red; text-align:center;">Failed to load dogs.</p>';
        hideLoader('dog-loader', ['dog-grid']);
    }
}

// 2. Joke API
async function fetchJoke() {
    const punchlineEl = document.getElementById('joke-punchline');
    punchlineEl.style.animation = 'none';
    punchlineEl.style.opacity = '0';
    
    document.getElementById('joke-setup').textContent = "Loading a funny setup...";
    document.getElementById('joke-punchline').textContent = "...";
    
    try {
        const response = await fetch('https://official-joke-api.appspot.com/random_joke');
        const data = await response.json();
        
        document.getElementById('joke-setup').textContent = data.setup;
        document.getElementById('joke-punchline').textContent = data.punchline;
        
        void punchlineEl.offsetWidth;
        punchlineEl.style.animation = 'fadeIn 1s forwards 1.5s'; 

    } catch (error) {
        console.error("Error fetching joke:", error);
        document.getElementById('joke-setup').textContent = "Oops! The jokes evaporated.";
        document.getElementById('joke-punchline').textContent = "Please try again.";
        punchlineEl.style.animation = 'fadeIn 0.5s forwards';
    }
}

// 3. Random User API
async function fetchRandomUser() {
    showLoader('user-loader', ['user-photo']);
    document.getElementById('user-name').textContent = "Loading...";
    document.getElementById('user-email').textContent = "...";
    document.getElementById('user-country').textContent = "...";

    try {
        const response = await fetch('https://randomuser.me/api/');
        const data = await response.json();
        const user = data.results[0];

        const imgEl = document.getElementById('user-photo');
        imgEl.src = user.picture.large;
        
        const applyUserDetails = () => {
            hideLoader('user-loader', ['user-photo']);
            document.getElementById('user-name').textContent = `${user.name.first} ${user.name.last}`;
            document.getElementById('user-email').textContent = user.email;
            document.getElementById('user-country').textContent = user.location.country;
        };

        imgEl.onload = applyUserDetails;
        imgEl.onerror = applyUserDetails;

    } catch (error) {
        console.error("Error fetching user:", error);
        document.getElementById('user-name').textContent = "Failed to load.";
        hideLoader('user-loader', []);
    }
}

// 4. JSONPlaceholder Users Directory API
async function fetchUsersDirectory() {
    const grid = document.getElementById('users-grid');
    grid.innerHTML = '';
    showLoader('directory-loader', []);
    
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        const users = await response.json();
        
        users.forEach(user => {
            const card = document.createElement('div');
            card.className = 'user-card';
            
            card.innerHTML = `
                <h3>${user.name}</h3>
                <p><span class="icon">📧</span> ${user.email.toLowerCase()}</p>
                <p><span class="icon">🏢</span> ${user.company.name}</p>
                <p><span class="icon">🌍</span> ${user.address.city}</p>
            `;
            
            grid.appendChild(card);
        });
        
        hideLoader('directory-loader', []);
    } catch (error) {
        console.error("Error fetching users directory:", error);
        grid.innerHTML = '<p style="text-align: center; width: 100%;">Failed to load users directory.</p>';
        hideLoader('directory-loader', []);
    }
}

// Initialize all sections on load
document.addEventListener('DOMContentLoaded', () => {
    fetchDogs(1); // load exactly 1 initially
    fetchJoke();
    fetchRandomUser();
    fetchUsersDirectory();
});
