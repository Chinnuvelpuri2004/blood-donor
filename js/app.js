// Blood Finder Application JavaScript

class BloodFinder {
    constructor() {
        this.apiBase = '../api';
        this.currentPage = this.getCurrentPage();
        this.init();
    }

    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('register.html')) return 'register';
        if (path.includes('admin.html')) return 'admin';
        return 'index';
    }

    init() {
        this.setupEventListeners();
        this.loadInitialData();
    }

    setupEventListeners() {
        // Search form
        const searchForm = document.getElementById('searchForm');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => this.handleSearch(e));
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Clear form button
        const clearForm = document.getElementById('clearForm');
        if (clearForm) {
            clearForm.addEventListener('click', () => this.clearRegisterForm());
        }

        // Show requests button
        const showRequests = document.getElementById('showRequests');
        if (showRequests) {
            showRequests.addEventListener('click', () => this.showBloodRequests());
        }

        // Show all donors button
        const showAllDonors = document.getElementById('showAllDonors');
        if (showAllDonors) {
            showAllDonors.addEventListener('click', () => this.showAllDonors());
        }

        // Test search button
        const testSearch = document.getElementById('testSearch');
        if (testSearch) {
            testSearch.addEventListener('click', () => this.testSearch());
        }

        // Tab switching
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Admin controls
        const refreshDonors = document.getElementById('refreshDonors');
        if (refreshDonors) {
            refreshDonors.addEventListener('click', () => this.loadDonors());
        }

        const refreshRequests = document.getElementById('refreshRequests');
        if (refreshRequests) {
            refreshRequests.addEventListener('click', () => this.loadBloodRequests());
        }

        // Search inputs
        const donorSearch = document.getElementById('donorSearch');
        if (donorSearch) {
            donorSearch.addEventListener('input', () => this.filterDonors());
        }

        const requestSearch = document.getElementById('requestSearch');
        if (requestSearch) {
            requestSearch.addEventListener('input', () => this.filterRequests());
        }
    }

    async loadInitialData() {
        if (this.currentPage === 'admin') {
            await this.loadDonors();
            await this.loadBloodRequests();
            await this.loadStats();
        } else if (this.currentPage === 'index') {
            // Load all donors by default on home page
            await this.loadAllDonorsOnPageLoad();
        }
    }

    async loadAllDonorsOnPageLoad() {
        try {
            console.log('Loading all donors on page load...');
            const response = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            
            if (response.success) {
                // Show results section
                const resultsSection = document.getElementById('resultsSection');
                if (resultsSection) {
                    resultsSection.classList.add('visible');
                }
                
                this.displaySearchResults(response);
            }
        } catch (error) {
            console.error('Failed to load initial donors:', error);
        }
    }

    async handleSearch(e) {
        e.preventDefault();
        
        // Get form values directly
        const bloodType = document.getElementById('bloodType').value;
        const city = document.getElementById('city').value;
        const state = document.getElementById('state').value;
        
        // Search form values
        console.log('Search - bloodType:', bloodType, 'city:', city, 'state:', state);
        
        const params = new URLSearchParams();
        
        // Only add blood type if selected (not empty)
        if (bloodType && bloodType.trim() !== '') {
            params.append('blood_type', bloodType);
        }
        
        // Add city and state if provided
        if (city && city.trim() !== '') {
            params.append('city', city.trim());
        }
        
        if (state && state.trim() !== '') {
            params.append('state', state.trim());
        }
        
        params.append('include_requests', 'true');

        try {
            const searchUrl = `${this.apiBase}/search.php?${params.toString()}`;
            console.log('Search URL:', searchUrl);
            
            // Show results section immediately
            const resultsSection = document.getElementById('resultsSection');
            if (resultsSection) {
                resultsSection.classList.add('visible');
                resultsSection.style.display = 'block';
                resultsSection.scrollIntoView({ behavior: 'smooth' });
            }
            
            this.showLoading('resultsSection');
            
            const response = await this.fetchData(searchUrl);
            
            console.log('API Response:', response);
            console.log('Number of donors found:', response.donors ? response.donors.length : 0);
            
            if (response && response.success) {
                console.log('Search successful, displaying results');
                this.displaySearchResults(response);
            } else {
                console.error('API returned success: false or no response');
                this.hideLoading('resultsSection');
                this.showError('Search failed: API returned error or no data');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.hideLoading('resultsSection');
            this.showError('Search failed: ' + error.message);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        // Convert checkbox to boolean
        data.is_available = formData.has('is_available');

        try {
            this.showLoading('registerForm');
            const response = await this.postData(`${this.apiBase}/register.php`, data);
            
            if (response.success) {
                this.showSuccessMessage();
                this.clearRegisterForm();
            }
        } catch (error) {
            this.showError('Registration failed: ' + error.message);
        }
    }

    async showBloodRequests() {
        try {
            this.showLoading('resultsSection');
            const response = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            
            if (response.success) {
                this.displaySearchResults(response);
                
                // Only switch to requests tab if it exists
                const requestsTab = document.getElementById('requestsTab');
                if (requestsTab) {
                    this.switchTab('requests');
                }
                
                document.getElementById('resultsSection').style.display = 'block';
                document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
            }
        } catch (error) {
            this.showError('Failed to load blood requests: ' + error.message);
        }
    }




    async showAllDonors() {
        console.log('Show all donors clicked');
        try {
            // Clear form
            document.getElementById('bloodType').value = '';
            document.getElementById('city').value = '';
            document.getElementById('state').value = '';
            
            // Show results section
            const resultsSection = document.getElementById('resultsSection');
            if (resultsSection) {
                resultsSection.classList.add('visible');
                resultsSection.scrollIntoView({ behavior: 'smooth' });
            }
            
            this.showLoading('resultsSection');
            
            // Load all donors
            const response = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            console.log('Show all donors response:', response);
            
            if (response.success) {
                this.displaySearchResults(response);
            }
        } catch (error) {
            console.error('Show all donors error:', error);
            this.showError('Failed to load all donors: ' + error.message);
        }
    }

    async testSearch() {
        console.log('Test search clicked');
        try {
            // Set form values for AB- search
            document.getElementById('bloodType').value = 'AB-';
            document.getElementById('city').value = 'vijayawadda';
            document.getElementById('state').value = 'andhra';
            
            // Show results section
            const resultsSection = document.getElementById('resultsSection');
            if (resultsSection) {
                resultsSection.classList.add('visible');
                resultsSection.style.display = 'block';
                resultsSection.style.visibility = 'visible';
                resultsSection.scrollIntoView({ behavior: 'smooth' });
            }
            
            this.showLoading('resultsSection');
            
            // Test AB- search
            const response = await this.fetchData(`${this.apiBase}/search.php?blood_type=AB-&city=vijayawadda&state=andhra&include_requests=true`);
            console.log('Test search response:', response);
            
            if (response.success) {
                this.displaySearchResults(response);
            } else {
                console.error('Test search failed');
                this.showError('Test search failed');
            }
        } catch (error) {
            console.error('Test search error:', error);
            this.showError('Test search failed: ' + error.message);
        }
    }

    async debugSearch() {
        console.log('=== DEBUG SEARCH START ===');
        
        // Check if elements exist
        const resultsSection = document.getElementById('resultsSection');
        const loadingSpinner = resultsSection ? resultsSection.querySelector('.loading-spinner') : null;
        const donorsList = document.getElementById('donorsList');
        
        console.log('resultsSection exists:', !!resultsSection);
        console.log('loadingSpinner exists:', !!loadingSpinner);
        console.log('donorsList exists:', !!donorsList);
        
        if (resultsSection) {
            console.log('resultsSection display:', window.getComputedStyle(resultsSection).display);
            console.log('resultsSection visibility:', window.getComputedStyle(resultsSection).visibility);
        }
        
        if (loadingSpinner) {
            console.log('loadingSpinner display:', window.getComputedStyle(loadingSpinner).display);
        }
        
        // Test API call
        try {
            console.log('Testing API call...');
            const response = await this.fetchData(`${this.apiBase}/search.php?blood_type=AB-&city=vijayawadda&state=andhra&include_requests=true`);
            console.log('API Response:', response);
            console.log('Number of donors:', response.donors ? response.donors.length : 0);
            
            if (response.donors && response.donors.length > 0) {
                console.log('First donor:', response.donors[0]);
            }
        } catch (error) {
            console.error('API Error:', error);
        }
        
        console.log('=== DEBUG SEARCH END ===');
    }



    displaySearchResults(data) {
        console.log('displaySearchResults called with:', data);
        
        // Force show results section immediately
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.classList.add('visible');
            resultsSection.style.display = 'block'; // Force display
            resultsSection.style.visibility = 'visible'; // Ensure visibility
            console.log('Results section made visible and forced display');
        }
        
        // Ensure DOM structure is correct FIRST
        this.ensureDOMStructure();
        
        // Hide loading AFTER ensuring DOM structure
        this.hideLoading('resultsSection');
        
        // Force hide loading spinner as backup
        setTimeout(() => {
            this.hideLoading('resultsSection');
        }, 100);
        
        this.updateResultsStats(data);
        console.log('About to display donors:', data.donors);
        this.displayDonors(data.donors);
        this.displayBloodRequests(data.requests);
        
        // Force hide all loading spinners as final backup
        setTimeout(() => {
            this.forceHideAllLoadingSpinners();
            if (resultsSection) {
                resultsSection.scrollIntoView({ behavior: 'smooth' });
            }
        }, 200);
    }

    ensureDOMStructure() {
        console.log('Ensuring DOM structure is correct...');
        
        // Check if donorsTab exists
        let donorsTab = document.getElementById('donorsTab');
        if (!donorsTab) {
            console.log('Creating donorsTab...');
            const tabContent = document.querySelector('.tab-content');
            if (tabContent) {
                donorsTab = document.createElement('div');
                donorsTab.id = 'donorsTab';
                donorsTab.className = 'tab-pane active';
                tabContent.appendChild(donorsTab);
            }
        }
        
        // Check if donorsList exists
        let donorsList = document.getElementById('donorsList');
        if (!donorsList && donorsTab) {
            console.log('Creating donorsList...');
            donorsList = document.createElement('div');
            donorsList.id = 'donorsList';
            donorsList.className = 'donors-grid';
            donorsTab.appendChild(donorsList);
        }
        
        console.log('DOM structure ensured. donorsTab:', !!donorsTab, 'donorsList:', !!donorsList);
    }

    updateResultsStats(data) {
        const donorCount = document.getElementById('donorCount');
        const requestCount = document.getElementById('requestCount');
        
        if (donorCount) {
            donorCount.textContent = `${data.total_donors} Donors Found`;
        }
        if (requestCount) {
            requestCount.textContent = `${data.total_requests} Requests`;
        }
    }

    displayDonors(donors) {
        console.log('displayDonors called with:', donors);
        
        // Ensure results section is visible first
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.classList.add('visible');
            resultsSection.style.display = 'block'; // Force display
            resultsSection.style.visibility = 'visible'; // Ensure visibility
        }
        
        // Find container (should exist after ensureDOMStructure)
        const container = document.getElementById('donorsList');
        console.log('Container found:', container);
        
        if (!container) {
            console.error('donorsList container still not found after ensureDOMStructure!');
            return;
        }

        // Clear any existing content
        container.innerHTML = '';
        
        // Render donors
        this.renderDonors(container, donors);
        
        // Force a reflow to ensure content is displayed
        container.offsetHeight;
    }

    renderDonors(container, donors) {
        console.log('renderDonors called with:', donors);
        
        if (!donors || donors.length === 0) {
            console.log('No donors to display');
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-user-slash"></i>
                    <h3>No donors found</h3>
                    <p>No donors match your search criteria. Try adjusting your search or check if the blood type and location are correct.</p>
                </div>
            `;
            return;
        }

        console.log('Displaying', donors.length, 'donors');

        const donorCards = donors.map(donor => {
            console.log('Rendering donor:', donor);
            return `
                <div class="donor-card">
                    <div class="card-header">
                        <h3 class="card-title">${donor.name || 'Unknown'}</h3>
                        <span class="status-badge ${donor.is_available ? 'status-available' : 'status-unavailable'}">
                            ${donor.is_available ? 'Available' : 'Unavailable'}
                        </span>
                    </div>
                    <div class="card-info">
                        <div class="info-item">
                            <span class="info-label">Blood Type</span>
                            <span class="info-value">${donor.blood_type || 'Unknown'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Location</span>
                            <span class="info-value">${donor.location || 'Not specified'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">City</span>
                            <span class="info-value">${donor.city || 'Unknown'}, ${donor.state || 'Unknown'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Phone</span>
                            <span class="info-value">${donor.phone || 'Not provided'}</span>
                        </div>
                    </div>
                    <div class="card-actions">
                        <a href="tel:${donor.phone || ''}" class="btn btn-primary btn-small">
                            <i class="fas fa-phone"></i>
                            Call
                        </a>
                        <a href="mailto:${donor.email || ''}" class="btn btn-secondary btn-small">
                            <i class="fas fa-envelope"></i>
                            Email
                        </a>
                    </div>
                </div>
            `;
        }).join('');

        console.log('Generated HTML for', donors.length, 'donors');
        container.innerHTML = donorCards;
        
        // Force a reflow
        container.offsetHeight;
        console.log('Donor cards rendered successfully');
    }

    displayBloodRequests(requests) {
        const container = document.getElementById('requestsList');
        if (!container) return;

        if (requests.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-exclamation-circle"></i>
                    <h3>No blood requests found</h3>
                    <p>No open blood requests match your criteria</p>
                </div>
            `;
            return;
        }

        container.innerHTML = requests.map(request => `
            <div class="request-card">
                <div class="card-header">
                    <h3 class="card-title">${request.patient_name}</h3>
                    <span class="status-badge status-${request.urgency.toLowerCase()}">
                        ${request.urgency}
                    </span>
                </div>
                <div class="card-info">
                    <div class="info-item">
                        <span class="info-label">Blood Type</span>
                        <span class="info-value">${request.blood_type}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Hospital</span>
                        <span class="info-value">${request.hospital}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Location</span>
                        <span class="info-value">${request.location}, ${request.city}, ${request.state}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Contact</span>
                        <span class="info-value">${request.contact_person}</span>
                    </div>
                </div>
                ${request.description ? `<p class="request-description">${request.description}</p>` : ''}
                <div class="card-actions">
                    <a href="tel:${request.contact_phone}" class="btn btn-primary btn-small">
                        <i class="fas fa-phone"></i>
                        Call
                    </a>
                    <span class="request-date">${new Date(request.created_at).toLocaleDateString()}</span>
                </div>
            </div>
        `).join('');
    }

    async loadDonors() {
        try {
            const response = await this.fetchData(`${this.apiBase}/search.php`);
            if (response.success) {
                this.displayDonorsTable(response.donors);
            }
        } catch (error) {
            this.showError('Failed to load donors: ' + error.message);
        }
    }

    displayDonorsTable(donors) {
        const tbody = document.getElementById('donorsTableBody');
        if (!tbody) return;

        tbody.innerHTML = donors.map(donor => `
            <tr>
                <td>${donor.name}</td>
                <td>${donor.email}</td>
                <td>${donor.phone}</td>
                <td><span class="blood-type">${donor.blood_type}</span></td>
                <td>${donor.location}, ${donor.city}</td>
                <td>
                    <span class="status-badge ${donor.is_available ? 'status-available' : 'status-unavailable'}">
                        ${donor.is_available ? 'Available' : 'Unavailable'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-small ${donor.is_available ? 'btn-secondary' : 'btn-primary'}" 
                            onclick="app.toggleDonorAvailability(${donor.id}, ${!donor.is_available})">
                        ${donor.is_available ? 'Mark Unavailable' : 'Mark Available'}
                    </button>
                </td>
            </tr>
        `).join('');
    }

    async loadBloodRequests() {
        try {
            const response = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            if (response.success) {
                this.displayRequestsTable(response.requests);
            }
        } catch (error) {
            this.showError('Failed to load blood requests: ' + error.message);
        }
        this.bloodRequests = response.requests;
    }

    displayRequestsTable(requests) {
        const tbody = document.getElementById('requestsTableBody');
        if (!tbody) return;

        tbody.innerHTML = requests.map(request => `
            <tr>
                <td>${request.patient_name}</td>
                <td>${request.contact_person}<br><small>${request.contact_phone}</small></td>
                <td><span class="blood-type">${request.blood_type}</span></td>
                <td>${request.hospital}</td>
                <td>
                    <span class="status-badge status-${request.urgency.toLowerCase()}">
                        ${request.urgency}
                    </span>
                </td>
                <td>
                    <span class="status-badge ${request.status === 'Open' ? 'status-available' : 'status-unavailable'}">
                        ${request.status}
                    </span>
                </td>
                <td>${new Date(request.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');
    }

    async loadStats() {
        try {
            const response = await this.fetchData(`${this.apiBase}/search.php`);
            if (response.success) {
                const totalDonors = response.donors.length;
                const availableDonors = response.donors.filter(d => d.is_available).length;
                
                document.getElementById('totalDonors').textContent = totalDonors;
                document.getElementById('availableDonors').textContent = availableDonors;
            }

            const requestResponse = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            if (requestResponse.success) {
                const openRequests = requestResponse.requests.filter(r => r.status === 'Open').length;
                document.getElementById('openRequests').textContent = openRequests;
            }
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    }

    async toggleDonorAvailability(donorId, isAvailable) {
        try {
            const response = await this.postData(`${this.apiBase}/toggle_availability.php`, {
                donor_id: donorId,
                is_available: isAvailable
            });
            
            if (response.success) {
                this.showSuccess('Availability updated successfully');
                this.loadDonors();
                this.loadStats();
            }
        } catch (error) {
            this.showError('Failed to update availability: ' + error.message);
        }
    }

    switchTab(tabName) {
        console.log('Switching to tab:', tabName);
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeTabBtn = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeTabBtn) {
            activeTabBtn.classList.add('active');
        }

        // Update tab content
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.remove('active');
        });
        
        const activeTabPane = document.getElementById(`${tabName}Tab`);
        if (activeTabPane) {
            activeTabPane.classList.add('active');
        } else {
            console.error(`Tab pane not found: ${tabName}Tab`);
        }
    }

    filterDonors() {
        const searchTerm = document.getElementById('donorSearch').value.toLowerCase();
        const bloodTypeFilter = document.getElementById('bloodTypeFilter').value;
        const rows = document.querySelectorAll('#donorsTableBody tr');
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            const bloodType = row.querySelector('.blood-type')?.textContent;
            
            const matchesSearch = !searchTerm || text.includes(searchTerm);
            const matchesBloodType = !bloodTypeFilter || bloodType === bloodTypeFilter;
            
            row.style.display = (matchesSearch && matchesBloodType) ? '' : 'none';
        });
    }

    filterRequests() {
        const searchTerm = document.getElementById('requestSearch').value.toLowerCase();
        const urgencyFilter = document.getElementById('urgencyFilter').value;
        const rows = document.querySelectorAll('#requestsTableBody tr');
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            const urgency = row.querySelector('.status-badge')?.textContent;
            
            const matchesSearch = !searchTerm || text.includes(searchTerm);
            const matchesUrgency = !urgencyFilter || urgency === urgencyFilter;
            
            row.style.display = (matchesSearch && matchesUrgency) ? '' : 'none';
        });
    }

    clearRegisterForm() {
        document.getElementById('registerForm').reset();
        document.getElementById('successMessage').style.display = 'none';
    }

    showSuccessMessage() {
        document.getElementById('successMessage').style.display = 'block';
        document.getElementById('registerForm').style.display = 'none';
    }

    showLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            // Show the results section
            element.classList.add('visible');
            element.style.display = 'block';
            element.style.visibility = 'visible';
            
            // Show the loading spinner
            const spinner = element.querySelector('.loading-spinner');
            if (spinner) {
                spinner.style.display = 'flex';
                console.log('Loading spinner shown for:', elementId);
            } else {
                console.log('No loading spinner found in:', elementId);
            }
        } else {
            console.log('Element not found for showing loading:', elementId);
        }
    }

    hideLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            const spinner = element.querySelector('.loading-spinner');
            if (spinner) {
                spinner.style.display = 'none';
                console.log('Loading spinner hidden for:', elementId);
            } else {
                console.log('No loading spinner found in:', elementId);
            }
        } else {
            console.log('Element not found for hiding loading:', elementId);
        }
        
        // Also try to hide any loading spinner in the entire document
        const allSpinners = document.querySelectorAll('.loading-spinner');
        allSpinners.forEach(spinner => {
            spinner.style.display = 'none';
            console.log('Force hidden loading spinner');
        });
    }

    forceHideAllLoadingSpinners() {
        console.log('Force hiding all loading spinners...');
        const allSpinners = document.querySelectorAll('.loading-spinner');
        allSpinners.forEach(spinner => {
            spinner.style.display = 'none';
            spinner.style.visibility = 'hidden';
            console.log('Force hidden loading spinner');
        });
        
        // Also try to hide any element with loading class
        const loadingElements = document.querySelectorAll('.loading');
        loadingElements.forEach(element => {
            element.style.display = 'none';
            element.style.visibility = 'hidden';
            console.log('Force hidden loading element');
        });
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'check-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    async fetchData(url) {
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Fetch error:', error);
            throw error;
        }
    }

    async postData(url, data) {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        if (result.error) {
            throw new Error(result.error);
        }
        
        return result;
    }
}

// Initialize the application
const app = new BloodFinder();

// Function to scroll to search section
function scrollToSearch() {
    const searchSection = document.getElementById('searchSection');
    if (searchSection) {
        searchSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Add notification styles
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
    }
    
    .notification.error {
        background: #f8d7da;
        color: #721c24;
        border: 1px solid #f5c6cb;
    }
    
    .notification.success {
        background: #d4edda;
        color: #155724;
        border: 1px solid #c3e6cb;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
