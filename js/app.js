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

        // Register form - FIXED: Proper form submission handling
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

        // Blood type filter
        const bloodTypeFilter = document.getElementById('bloodTypeFilter');
        if (bloodTypeFilter) {
            bloodTypeFilter.addEventListener('change', () => this.filterDonors());
        }

        // Urgency filter
        const urgencyFilter = document.getElementById('urgencyFilter');
        if (urgencyFilter) {
            urgencyFilter.addEventListener('change', () => this.filterRequests());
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
            
            if (response && response.success) {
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
            
            if (response && response.success) {
                console.log('Search successful, displaying results');
                this.displaySearchResults(response);
            } else {
                console.error('API returned success: false or no response');
                this.hideLoading('resultsSection');
                this.showError('Search failed: No data found or API error');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.hideLoading('resultsSection');
            this.showError('Search failed: ' + error.message);
        }
    }

    // FIXED: Proper form data submission to API
    async handleRegister(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        // Create data object from form
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            blood_type: formData.get('blood_type'),
            location: formData.get('location'),
            city: formData.get('city'),
            state: formData.get('state'),
            last_donation_date: formData.get('last_donation_date') || null,
            is_available: formData.has('is_available') ? 1 : 0
        };

        console.log('Registration data:', data);

        try {
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';
            
            const response = await this.postData(`${this.apiBase}/register.php`, data);
            
            console.log('Registration response:', response);
            
            if (response && response.success) {
                this.showSuccessMessage();
                this.clearRegisterForm();
                this.showSuccess('Registration successful! You are now a registered blood donor.');
            } else {
                throw new Error(response.message || 'Registration failed');
            }
            
            // Restore button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            
        } catch (error) {
            console.error('Registration error:', error);
            this.showError('Registration failed: ' + error.message);
            
            // Restore button
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-user-plus"></i> Register as Donor';
            }
        }
    }

    async showBloodRequests() {
        try {
            this.showLoading('resultsSection');
            
            // Show results section
            const resultsSection = document.getElementById('resultsSection');
            if (resultsSection) {
                resultsSection.classList.add('visible');
                resultsSection.style.display = 'block';
            }
            
            const response = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            
            if (response && response.success) {
                this.displaySearchResults(response);
                
                // Switch to requests tab if it exists
                const requestsTab = document.getElementById('requestsTab');
                if (requestsTab) {
                    this.switchTab('requests');
                }
                
                resultsSection.scrollIntoView({ behavior: 'smooth' });
            }
        } catch (error) {
            this.hideLoading('resultsSection');
            this.showError('Failed to load blood requests: ' + error.message);
        }
    }

    async showAllDonors() {
        console.log('Show all donors clicked');
        try {
            // Clear form
            const bloodTypeEl = document.getElementById('bloodType');
            const cityEl = document.getElementById('city');
            const stateEl = document.getElementById('state');
            
            if (bloodTypeEl) bloodTypeEl.value = '';
            if (cityEl) cityEl.value = '';
            if (stateEl) stateEl.value = '';
            
            // Show results section
            const resultsSection = document.getElementById('resultsSection');
            if (resultsSection) {
                resultsSection.classList.add('visible');
                resultsSection.style.display = 'block';
                resultsSection.scrollIntoView({ behavior: 'smooth' });
            }
            
            this.showLoading('resultsSection');
            
            // Load all donors
            const response = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            console.log('Show all donors response:', response);
            
            if (response && response.success) {
                this.displaySearchResults(response);
            } else {
                this.hideLoading('resultsSection');
                this.showError('Failed to load donors');
            }
        } catch (error) {
            console.error('Show all donors error:', error);
            this.hideLoading('resultsSection');
            this.showError('Failed to load all donors: ' + error.message);
        }
    }

    displaySearchResults(data) {
        console.log('displaySearchResults called with:', data);
        
        // Ensure results section is visible
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.classList.add('visible');
            resultsSection.style.display = 'block';
            resultsSection.style.visibility = 'visible';
        }
        
        // Hide loading
        this.hideLoading('resultsSection');
        
        // Update stats
        this.updateResultsStats(data);
        
        // Display content
        this.displayDonors(data.donors || []);
        this.displayBloodRequests(data.requests || []);
        
        // Scroll to results
        if (resultsSection) {
            resultsSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    updateResultsStats(data) {
        const donorCount = document.getElementById('donorCount');
        const requestCount = document.getElementById('requestCount');
        
        const totalDonors = data.total_donors || (data.donors ? data.donors.length : 0);
        const totalRequests = data.total_requests || (data.requests ? data.requests.length : 0);
        
        if (donorCount) {
            donorCount.textContent = `${totalDonors} Donors Found`;
        }
        if (requestCount) {
            requestCount.textContent = `${totalRequests} Requests`;
        }
    }

    displayDonors(donors) {
        console.log('displayDonors called with:', donors);
        
        const container = document.getElementById('donorsList');
        if (!container) {
            console.error('donorsList container not found!');
            return;
        }

        // Clear existing content
        container.innerHTML = '';
        
        if (!donors || donors.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-user-slash"></i>
                    <h3>No donors found</h3>
                    <p>No donors match your search criteria. Try adjusting your search or check back later.</p>
                </div>
            `;
            return;
        }

        console.log('Displaying', donors.length, 'donors');

        const donorCards = donors.map(donor => `
            <div class="donor-card">
                <div class="card-header">
                    <h3 class="card-title">${this.escapeHtml(donor.name || 'Unknown')}</h3>
                    <span class="status-badge ${donor.is_available ? 'status-available' : 'status-unavailable'}">
                        ${donor.is_available ? 'Available' : 'Unavailable'}
                    </span>
                </div>
                <div class="card-info">
                    <div class="info-item">
                        <span class="info-label">Blood Type</span>
                        <span class="info-value blood-type">${this.escapeHtml(donor.blood_type || 'Unknown')}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Location</span>
                        <span class="info-value">${this.escapeHtml(donor.location || 'Not specified')}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">City</span>
                        <span class="info-value">${this.escapeHtml(donor.city || 'Unknown')}, ${this.escapeHtml(donor.state || 'Unknown')}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Phone</span>
                        <span class="info-value">${this.escapeHtml(donor.phone || 'Not provided')}</span>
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
        `).join('');

        container.innerHTML = donorCards;
    }

    displayBloodRequests(requests) {
        const container = document.getElementById('requestsList');
        if (!container) return;

        if (!requests || requests.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-exclamation-circle"></i>
                    <h3>No blood requests found</h3>
                    <p>No open blood requests at this time</p>
                </div>
            `;
            return;
        }

        container.innerHTML = requests.map(request => `
            <div class="request-card">
                <div class="card-header">
                    <h3 class="card-title">${this.escapeHtml(request.patient_name)}</h3>
                    <span class="status-badge status-${request.urgency.toLowerCase()}">
                        ${this.escapeHtml(request.urgency)}
                    </span>
                </div>
                <div class="card-info">
                    <div class="info-item">
                        <span class="info-label">Blood Type</span>
                        <span class="info-value blood-type">${this.escapeHtml(request.blood_type)}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Hospital</span>
                        <span class="info-value">${this.escapeHtml(request.hospital)}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Location</span>
                        <span class="info-value">${this.escapeHtml(request.location)}, ${this.escapeHtml(request.city)}, ${this.escapeHtml(request.state)}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Contact</span>
                        <span class="info-value">${this.escapeHtml(request.contact_person)}</span>
                    </div>
                </div>
                ${request.description ? `<p class="request-description">${this.escapeHtml(request.description)}</p>` : ''}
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

    // FIXED: Load donors for admin panel
    async loadDonors() {
        try {
            const response = await this.fetchData(`${this.apiBase}/search.php`);
            if (response && response.success) {
                this.allDonors = response.donors || [];
                this.displayDonorsTable(this.allDonors);
            }
        } catch (error) {
            this.showError('Failed to load donors: ' + error.message);
        }
    }

    displayDonorsTable(donors) {
        const tbody = document.getElementById('donorsTableBody');
        if (!tbody) return;

        if (!donors || donors.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No donors found</td></tr>';
            return;
        }

        tbody.innerHTML = donors.map(donor => `
            <tr>
                <td>${this.escapeHtml(donor.name)}</td>
                <td>${this.escapeHtml(donor.email)}</td>
                <td>${this.escapeHtml(donor.phone)}</td>
                <td><span class="blood-type">${this.escapeHtml(donor.blood_type)}</span></td>
                <td>${this.escapeHtml(donor.location)}, ${this.escapeHtml(donor.city)}</td>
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

    // FIXED: Load blood requests for admin panel
    async loadBloodRequests() {
        try {
            const response = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            if (response && response.success) {
                this.allRequests = response.requests || [];
                this.displayRequestsTable(this.allRequests);
            }
        } catch (error) {
            this.showError('Failed to load blood requests: ' + error.message);
        }
    }

    displayRequestsTable(requests) {
        const tbody = document.getElementById('requestsTableBody');
        if (!tbody) return;

        if (!requests || requests.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No requests found</td></tr>';
            return;
        }

        tbody.innerHTML = requests.map(request => `
            <tr>
                <td>${this.escapeHtml(request.patient_name)}</td>
                <td>${this.escapeHtml(request.contact_person)}<br><small>${this.escapeHtml(request.contact_phone)}</small></td>
                <td><span class="blood-type">${this.escapeHtml(request.blood_type)}</span></td>
                <td>${this.escapeHtml(request.hospital)}</td>
                <td>
                    <span class="status-badge status-${request.urgency.toLowerCase()}">
                        ${this.escapeHtml(request.urgency)}
                    </span>
                </td>
                <td>
                    <span class="status-badge ${request.status === 'Open' ? 'status-available' : 'status-unavailable'}">
                        ${this.escapeHtml(request.status)}
                    </span>
                </td>
                <td>${new Date(request.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');
    }

    // FIXED: Load actual stats from database
    async loadStats() {
        try {
            const response = await this.fetchData(`${this.apiBase}/search.php?include_requests=true`);
            if (response && response.success) {
                const donors = response.donors || [];
                const requests = response.requests || [];
                
                const totalDonors = donors.length;
                const availableDonors = donors.filter(d => d.is_available).length;
                const openRequests = requests.filter(r => r.status === 'Open').length;
                
                const totalDonorsEl = document.getElementById('totalDonors');
                const availableDonorsEl = document.getElementById('availableDonors');
                const openRequestsEl = document.getElementById('openRequests');
                
                if (totalDonorsEl) totalDonorsEl.textContent = totalDonors;
                if (availableDonorsEl) availableDonorsEl.textContent = availableDonors;
                if (openRequestsEl) openRequestsEl.textContent = openRequests;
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
            
            if (response && response.success) {
                this.showSuccess('Availability updated successfully');
                await this.loadDonors();
                await this.loadStats();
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
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });

        // Update tab content
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.remove('active');
        });
        
        const activeTabPane = document.getElementById(`${tabName}Tab`);
        if (activeTabPane) {
            activeTabPane.classList.add('active');
        }
    }

    filterDonors() {
        if (!this.allDonors) return;
        
        const searchTerm = document.getElementById('donorSearch')?.value.toLowerCase() || '';
        const bloodTypeFilter = document.getElementById('bloodTypeFilter')?.value || '';
        
        const filtered = this.allDonors.filter(donor => {
            const matchesSearch = !searchTerm || 
                donor.name.toLowerCase().includes(searchTerm) ||
                donor.email.toLowerCase().includes(searchTerm) ||
                donor.phone.includes(searchTerm);
                
            const matchesBloodType = !bloodTypeFilter || donor.blood_type === bloodTypeFilter;
            
            return matchesSearch && matchesBloodType;
        });
        
        this.displayDonorsTable(filtered);
    }

    filterRequests() {
        if (!this.allRequests) return;
        
        const searchTerm = document.getElementById('requestSearch')?.value.toLowerCase() || '';
        const urgencyFilter = document.getElementById('urgencyFilter')?.value || '';
        
        const filtered = this.allRequests.filter(request => {
            const matchesSearch = !searchTerm ||
                request.patient_name.toLowerCase().includes(searchTerm) ||
                request.hospital.toLowerCase().includes(searchTerm);
                
            const matchesUrgency = !urgencyFilter || request.urgency === urgencyFilter;
            
            return matchesSearch && matchesUrgency;
        });
        
        this.displayRequestsTable(filtered);
    }

    clearRegisterForm() {
        const form = document.getElementById('registerForm');
        if (form) {
            form.reset();
        }
        const successMessage = document.getElementById('successMessage');
        if (successMessage) {
            successMessage.style.display = 'none';
        }
    }

    showSuccessMessage() {
        const successMessage = document.getElementById('successMessage');
        const registerForm = document.getElementById('registerForm');
        
        if (successMessage) {
            successMessage.style.display = 'block';
        }
        if (registerForm) {
            registerForm.style.display = 'none';
        }
    }

    showLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            const spinner = element.querySelector('.loading-spinner');
            if (spinner) {
                spinner.style.display = 'flex';
            }
        }
    }

    hideLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            const spinner = element.querySelector('.loading-spinner');
            if (spinner) {
                spinner.style.display = 'none';
            }
        }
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

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    async fetchData(url) {
        try {
            console.log('Fetching:', url);
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Fetch response:', data);
            return data;
        } catch (error) {
            console.error('Fetch error:', error);
            throw error;
        }
    }

    async postData(url, data) {
        try {
            console.log('Posting to:', url, 'Data:', data);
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
            console.log('Post response:', result);
            
            if (result.error) {
                throw new Error(result.error);
            }
            
            return result;
        } catch (error) {
            console.error('Post error:', error);
            throw error;
        }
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
        max-width: 400px;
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