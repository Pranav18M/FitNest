// FitNest JavaScript Functionality

// Global variables
let userData = {};
let isMetric = true;
let currentStep = 1;
let isLoginMode = true;

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('FitNest app initialized');
    setupEventListeners();
    checkExistingUser();
});

// Setup all event listeners
function setupEventListeners() {
    // Auth form submission
    const authForm = document.getElementById('loginRegisterForm');
    if (authForm) {
        authForm.addEventListener('submit', handleAuth);
    }
    
    // Switch between login and register
    const switchAuthBtn = document.getElementById('switchAuth');
    if (switchAuthBtn) {
        switchAuthBtn.addEventListener('click', switchAuthMode);
    }
    
    // Unit toggle
    const metricToggle = document.getElementById('metricToggle');
    if (metricToggle) {
        metricToggle.addEventListener('click', toggleUnits);
    }
    
    // Radio button selections
    setupRadioSelections();
}

// Check if user is already logged in
function checkExistingUser() {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        const userEmail = JSON.parse(currentUser);
        const existingUser = JSON.parse(localStorage.getItem(`user_${userEmail}`) || '{}');
        if (existingUser.email) {
            userData = existingUser;
            if (userData.hasCompletedSetup) {
                showDashboard();
            } else {
                showUserInputForm();
            }
        }
    }
}

// Setup radio button selections with visual feedback
function setupRadioSelections() {
    const radioGroups = ['gender', 'bodyType', 'goal', 'diet'];
    
    radioGroups.forEach(groupName => {
        const options = document.querySelectorAll(`input[name="${groupName}"]`);
        options.forEach(option => {
            option.addEventListener('change', function() {
                // Remove selected class from all options in this group
                document.querySelectorAll(`input[name="${groupName}"]`).forEach(radio => {
                    radio.closest('.radio-option').classList.remove('selected');
                });
                // Add selected class to the chosen option
                if (this.checked) {
                    this.closest('.radio-option').classList.add('selected');
                }
            });
        });
    });
}

// Switch between login and register modes
function switchAuthMode() {
    isLoginMode = !isLoginMode;
    const authTitle = document.getElementById('authTitle');
    const authButton = document.getElementById('authButton');
    const switchButton = document.getElementById('switchAuth');
    const nameGroup = document.getElementById('nameGroup');
    
    if (isLoginMode) {
        authTitle.textContent = 'Welcome Back to FitNest';
        authButton.textContent = 'Login';
        switchButton.textContent = "Don't have an account? Register";
        nameGroup.classList.add('hidden');
    } else {
        authTitle.textContent = 'Join FitNest Today';
        authButton.textContent = 'Register';
        switchButton.textContent = 'Already have an account? Login';
        nameGroup.classList.remove('hidden');
    }
}

// Handle authentication (login/register)
function handleAuth(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const name = document.getElementById('name').value.trim();
    
    // Basic validation
    if (!email || !password || (!isLoginMode && !name)) {
        showMessage('Please fill in all required fields.', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage('Please enter a valid email address.', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters long.', 'error');
        return;
    }
    
    if (isLoginMode) {
        // Login logic
        const existingUser = getStoredUser(email);
        if (existingUser && existingUser.password === password) {
            userData = existingUser;
            localStorage.setItem('currentUser', JSON.stringify(email));
            showMessage('Login successful!', 'success');
            
            setTimeout(() => {
                if (userData.hasCompletedSetup) {
                    showDashboard();
                } else {
                    showUserInputForm();
                }
            }, 1000);
        } else {
            showMessage('Invalid email or password. Please try again.', 'error');
        }
    } else {
        // Register logic
        const existingUser = getStoredUser(email);
        if (existingUser) {
            showMessage('An account with this email already exists. Please login instead.', 'error');
            return;
        }
        
        userData = {
            name: name,
            email: email,
            password: password,
            hasCompletedSetup: false,
            createdAt: new Date().toISOString()
        };
        
        storeUser(email, userData);
        localStorage.setItem('currentUser', JSON.stringify(email));
        showMessage('Registration successful!', 'success');
        
        setTimeout(() => {
            showUserInputForm();
        }, 1000);
    }
}

// Utility functions for user storage
function getStoredUser(email) {
    const userKey = `user_${email}`;
    const stored = localStorage.getItem(userKey);
    return stored ? JSON.parse(stored) : null;
}

function storeUser(email, userData) {
    const userKey = `user_${email}`;
    localStorage.setItem(userKey, JSON.stringify(userData));
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show different sections of the app
function showUserInputForm() {
    document.getElementById('authForm').classList.add('hidden');
    document.getElementById('userInputForm').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
}

function showDashboard() {
    document.getElementById('authForm').classList.add('hidden');
    document.getElementById('userInputForm').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    
    updateDashboard();
}

// Step navigation
function nextStep(step) {
    // Validate current step
    if (!validateCurrentStep()) {
        return;
    }
    
    // Update step indicator
    document.getElementById(`step${currentStep}`).classList.remove('active');
    document.getElementById(`step${currentStep}`).classList.add('completed');
    document.getElementById(`stepContent${currentStep}`).classList.add('hidden');
    
    currentStep = step;
    
    document.getElementById(`step${step}`).classList.add('active');
    document.getElementById(`stepContent${step}`).classList.remove('hidden');
}

// Validate current step data
function validateCurrentStep() {
    switch(currentStep) {
        case 1:
            const age = document.getElementById('age').value;
            const gender = document.querySelector('input[name="gender"]:checked');
            const height = document.getElementById('height').value;
            const weight = document.getElementById('weight').value;
            
            if (!age || !gender || !height || !weight) {
                showMessage('Please fill in all fields in Step 1.', 'error');
                return false;
            }
            
            if (age < 16 || age > 80) {
                showMessage('Please enter an age between 16 and 80.', 'error');
                return false;
            }
            
            userData.age = parseInt(age);
            userData.gender = gender.value;
            userData.height = parseFloat(height);
            userData.weight = parseFloat(weight);
            userData.isMetric = isMetric;
            break;
            
        case 2:
            const bodyType = document.querySelector('input[name="bodyType"]:checked');
            if (!bodyType) {
                showMessage('Please select your body type.', 'error');
                return false;
            }
            userData.bodyType = bodyType.value;
            break;
            
        case 3:
            const goal = document.querySelector('input[name="goal"]:checked');
            if (!goal) {
                showMessage('Please select your fitness goal.', 'error');
                return false;
            }
            userData.goal = goal.value;
            break;
            
        case 4:
            const diet = document.querySelector('input[name="diet"]:checked');
            if (!diet) {
                showMessage('Please select your diet preference.', 'error');
                return false;
            }
            userData.diet = diet.value;
            break;
    }
    
    return true;
}

// Toggle between metric and imperial units
function toggleUnits() {
    isMetric = !isMetric;
    const toggle = document.getElementById('metricToggle');
    const heightInput = document.getElementById('height');
    const weightInput = document.getElementById('weight');
    const targetWeightInput = document.getElementById('targetWeight');
    
    if (isMetric) {
        toggle.innerHTML = '<div>Metric</div><div style="font-size: 0.8rem;">cm/kg</div>';
        toggle.classList.add('active');
        heightInput.placeholder = 'Height in cm';
        weightInput.placeholder = 'Weight in kg';
        if (targetWeightInput) targetWeightInput.placeholder = 'Target weight in kg';
    } else {
        toggle.innerHTML = '<div>Imperial</div><div style="font-size: 0.8rem;">ft/lb</div>';
        toggle.classList.remove('active');
        heightInput.placeholder = 'Height in feet';
        weightInput.placeholder = 'Weight in lbs';
        if (targetWeightInput) targetWeightInput.placeholder = 'Target weight in lbs';
    }
}

// Generate personalized plan
function generatePlan() {
    const targetWeight = document.getElementById('targetWeight').value;
    if (!targetWeight) {
        showMessage('Please enter your target weight.', 'error');
        return;
    }
    
    userData.targetWeight = parseFloat(targetWeight);
    userData.hasCompletedSetup = true;
    userData.updatedAt = new Date().toISOString();
    
    // Save user data
    storeUser(userData.email, userData);
    
    // Generate workout and diet plans
    generateWorkoutPlan();
    generateDietPlan();
    
    showMessage('Your personalized plan has been generated!', 'success');
    
    setTimeout(() => {
        showDashboard();
    }, 1500);
}

// Generate workout plan based on user data
function generateWorkoutPlan() {
    const workoutPlans = {
        lose_weight: {
            'Day 1 (Full Body HIIT)': 'Burpees (3x10), Mountain Climbers (3x15), Jump Squats (3x12), Push-ups (3x8), High Knees (3x30s)',
            'Day 2 (Cardio + Core)': 'Running/Cycling (30 min), Plank (3x45s), Bicycle Crunches (3x15), Russian Twists (3x20)',
            'Day 3 (Strength Circuit)': 'Squats (3x12), Lunges (3x10 each leg), Push-ups (3x8), Dips (3x6), Pull-ups (3x5)',
            'Day 4 (Active Recovery)': 'Walking (30 min), Yoga flow (20 min), Light stretching (15 min)',
            'Day 5 (HIIT Cardio)': 'Sprint Intervals (8x30s), Box Jumps (3x8), Battle Ropes (3x30s), Kettlebell Swings (3x15)',
            'Day 6 (Full Body)': 'Deadlifts (3x8), Bench Press (3x10), Rows (3x10), Overhead Press (3x8)',
            'Day 7 (Rest)': 'Complete rest or gentle yoga (20 min)'
        },
        gain_muscle: {
            'Day 1 (Chest & Triceps)': 'Bench Press (4x8), Push-ups (3x12), Dips (3x10), Dumbbell Fly (3x10), Tricep Extensions (3x12)',
            'Day 2 (Back & Biceps)': 'Pull-ups (4x6), Deadlifts (4x6), Rows (4x8), Lat Pulldowns (3x10), Bicep Curls (3x12)',
            'Day 3 (Legs)': 'Squats (4x8), Lunges (3x10 each leg), Leg Press (3x12), Calf Raises (4x15), Romanian Deadlifts (3x10)',
            'Day 4 (Rest)': 'Light stretching and mobility work (20 min)',
            'Day 5 (Shoulders & Abs)': 'Military Press (4x8), Lateral Raises (3x12), Plank (3x60s), Crunches (3x15), Pike Press (3x8)',
            'Day 6 (Full Body)': 'Compound movements, functional training (45 min)',
            'Day 7 (Rest & Recovery)': 'Complete rest, foam rolling (15 min)'
        },
        get_shredded: {
            'Day 1 (Upper HIIT)': 'Push-ups (4x12), Pull-ups (4x8), Burpees (4x8), Mountain Climbers (4x20), Battle Ropes (4x30s)',
            'Day 2 (Lower HIIT)': 'Jump Squats (4x15), Lunges (4x12 each leg), Box Jumps (4x10), Plyometric Training (30 min)',
            'Day 3 (Core Intensive)': 'Plank Variations (5x45s), Dead Bug (3x10 each side), Hollow Body Hold (4x30s), Russian Twists (4x25)',
            'Day 4 (Cardio)': 'HIIT Running (25 min), Jump Rope (3x2 min), Stair Climbing (15 min)',
            'Day 5 (Full Body Circuit)': 'Thrusters (4x10), Renegade Rows (3x8), Squat to Press (4x12), Turkish Get-ups (3x5 each side)',
            'Day 6 (Metabolic)': 'Tabata Protocol (20 min), Kettlebell Complex (25 min)',
            'Day 7 (Active Recovery)': 'Light yoga (30 min), Walking (20 min)'
        },
        stay_fit: {
            'Day 1 (Full Body)': 'Squats (3x10), Push-ups (3x8), Plank (3x30s), Lunges (3x8 each leg), Glute Bridges (3x12)',
            'Day 2 (Cardio)': 'Brisk Walking (30 min), Cycling (20 min), Jump Rope (3x1 min)',
            'Day 3 (Strength)': 'Bodyweight Squats (3x12), Modified Push-ups (3x8), Wall Sit (3x30s), Calf Raises (3x15)',
            'Day 4 (Flexibility)': 'Yoga Flow (30 min), Stretching Routine (20 min)',
            'Day 5 (Circuit)': 'Circuit Training (25 min): Mix of cardio and strength exercises',
            'Day 6 (Outdoor Activity)': 'Hiking, Swimming, Sports, or Dancing (45 min)',
            'Day 7 (Rest)': 'Gentle stretching or complete rest'
        }
    };
    
    userData.workoutPlan = workoutPlans[userData.goal] || workoutPlans.stay_fit;
}

// Generate diet plan based on user preferences
function generateDietPlan() {
    const dietPlans = {
        vegetarian: {
            'Breakfast': 'Greek yogurt with berries and nuts, Whole grain toast with avocado, Green smoothie with spinach and banana',
            'Lunch': 'Quinoa salad with vegetables and chickpeas, Lentil soup with whole grain bread, Caprese sandwich with mozzarella',
            'Dinner': 'Stir-fried tofu with vegetables and brown rice, Pasta with marinara sauce and vegetables, Bean and vegetable curry',
            'Snacks': 'Hummus with carrots, Mixed nuts and seeds, Apple with almond butter'
        },
        vegan: {
            'Breakfast': 'Oatmeal with banana and almond butter, Chia seed pudding with berries, Smoothie bowl with fruits and nuts',
            'Lunch': 'Buddha bowl with quinoa and roasted vegetables, Black bean and sweet potato salad, Lentil and vegetable wrap',
            'Dinner': 'Chickpea curry with brown rice, Stuffed bell peppers with quinoa, Asian stir-fry with tofu and vegetables',
            'Snacks': 'Fresh fruit, Raw vegetables with hummus, Trail mix with nuts and dried fruit'
        },
        keto: {
            'Breakfast': 'Scrambled eggs with cheese and avocado, Keto smoothie with MCT oil, Bacon and eggs with spinach',
            'Lunch': 'Grilled chicken salad with olive oil dressing, Tuna salad lettuce wraps, Cauliflower rice bowl with protein',
            'Dinner': 'Salmon with roasted broccoli, Beef stir-fry with low-carb vegetables, Chicken thighs with asparagus',
            'Snacks': 'Nuts and seeds, Cheese and olives, Avocado with salt and lime'
        },
        mediterranean: {
            'Breakfast': 'Greek yogurt with honey and walnuts, Whole grain toast with olive oil and tomatoes, Mediterranean omelet',
            'Lunch': 'Greek salad with olive oil and feta, Hummus and vegetable wrap, Grilled fish with quinoa tabbouleh',
            'Dinner': 'Grilled chicken with roasted vegetables, Mediterranean pasta with olives, Fish with herbs and lemon',
            'Snacks': 'Olives and cheese, Fresh fruit with nuts, Whole grain crackers with hummus'
        },
        none: {
            'Breakfast': 'Balanced breakfast with protein, carbs, and healthy fats, Examples: Eggs with toast and fruit, Oatmeal with protein powder',
            'Lunch': 'Lean protein with vegetables and whole grains, Examples: Chicken salad, Turkey sandwich with vegetables',
            'Dinner': 'Balanced dinner with protein, vegetables, and complex carbs, Examples: Grilled fish with rice and vegetables',
            'Snacks': 'Healthy snacks between meals, Examples: Fruits, nuts, yogurt, vegetables with dip'
        }
    };
    
    userData.dietPlan = dietPlans[userData.diet] || dietPlans.none;
}

// Update dashboard with user data
function updateDashboard() {
    // Update profile information
    document.getElementById('dashAge').textContent = userData.age;
    document.getElementById('dashCurrent').textContent = `${userData.weight}${userData.isMetric ? 'kg' : 'lbs'}`;
    document.getElementById('dashTarget').textContent = `${userData.targetWeight}${userData.isMetric ? 'kg' : 'lbs'}`;
    
    // Calculate and display BMI
    const bmi = calculateBMI();
    document.getElementById('dashBMI').textContent = bmi.toFixed(1);
    
    // Update progress bar
    updateProgress();
    
    // Display workout plan
    displayWorkoutPlan();
    
    // Display diet plan
    displayDietPlan();
}

// Calculate BMI
function calculateBMI() {
    let height = userData.height;
    let weight = userData.weight;
    
    if (!userData.isMetric) {
        // Convert to metric
        height = height * 30.48; // feet to cm
        weight = weight * 0.453592; // lbs to kg
    }
    
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
}

// Update progress towards goal
function updateProgress() {
    const current = userData.weight;
    const target = userData.targetWeight;
    const initial = userData.initialWeight || userData.weight;
    
    let progress = 0;
    let progressText = 'Getting started...';
    
    if (current !== target) {
        const totalChange = Math.abs(target - initial);
        const currentChange = Math.abs(initial - current);
        progress = (currentChange / totalChange) * 100;
        progress = Math.min(progress, 100);
        
        if (target < initial) {
            progressText = `Lost ${(initial - current).toFixed(1)}${userData.isMetric ? 'kg' : 'lbs'} out of ${totalChange.toFixed(1)}${userData.isMetric ? 'kg' : 'lbs'} goal`;
        } else {
            progressText = `Gained ${(current - initial).toFixed(1)}${userData.isMetric ? 'kg' : 'lbs'} out of ${totalChange.toFixed(1)}${userData.isMetric ? 'kg' : 'lbs'} goal`;
        }
    }
    
    document.getElementById('progressBar').style.width = `${progress}%`;
    document.getElementById('progressText').textContent = progressText;
}

// Display workout plan in dashboard
function displayWorkoutPlan() {
    const workoutContainer = document.getElementById('workoutPlan');
    let workoutHTML = '';
    
    for (const [day, exercises] of Object.entries(userData.workoutPlan)) {
        workoutHTML += `
            <div class="workout-day">
                <h4>${day}</h4>
                <div class="exercises">${exercises}</div>
            </div>
        `;
    }
    
    workoutContainer.innerHTML = workoutHTML;
}

// Display diet plan in dashboard
function displayDietPlan() {
    const dietContainer = document.getElementById('dietPlan');
    let dietHTML = '';
    
    for (const [meal, foods] of Object.entries(userData.dietPlan)) {
        dietHTML += `
            <div class="meal-plan">
                <h4>${meal}</h4>
                <p>${foods}</p>
            </div>
        `;
    }
    
    dietContainer.innerHTML = dietHTML;
}

// Update user's current weight
function updateWeight() {
    const newWeight = document.getElementById('updateWeight').value;
    
    if (!newWeight || isNaN(newWeight)) {
        showMessage('Please enter a valid weight.', 'error');
        return;
    }
    
    if (!userData.initialWeight) {
        userData.initialWeight = userData.weight;
    }
    
    userData.weight = parseFloat(newWeight);
    userData.lastWeightUpdate = new Date().toISOString();
    
    // Save updated data
    storeUser(userData.email, userData);
    
    // Update dashboard
    updateDashboard();
    
    // Clear input
    document.getElementById('updateWeight').value = '';
    
    showMessage('Weight updated successfully!', 'success');
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    userData = {};
    currentStep = 1;
    
    // Reset form
    document.getElementById('loginRegisterForm').reset();
    
    // Show auth form
    document.getElementById('authForm').classList.remove('hidden');
    document.getElementById('userInputForm').classList.add('hidden');
    document.getElementById('dashboard').classList.add('hidden');
    
    showMessage('Logged out successfully!', 'success');
}

// Show messages to user
function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.success-message, .error-message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'success' ? 'success-message' : 'error-message';
    messageDiv.textContent = message;
    
    // Add to the current visible form
    let targetContainer;
    if (!document.getElementById('authForm').classList.contains('hidden')) {
        targetContainer = document.getElementById('authForm');
    } else if (!document.getElementById('userInputForm').classList.contains('hidden')) {
        targetContainer = document.getElementById('userInputForm');
    } else {
        targetContainer = document.getElementById('dashboard');
    }
    
    targetContainer.insertBefore(messageDiv, targetContainer.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Export functions for global access (if needed)
window.FitNest = {
    nextStep,
    generatePlan,
    updateWeight,
    logout,
    toggleUnits
};