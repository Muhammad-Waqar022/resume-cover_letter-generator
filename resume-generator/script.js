// Global Variables and State
let isGenerated = false;
let currentPage = '';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Set current page
    currentPage = getCurrentPage();
    
    // Initialize theme
    initializeTheme();
    
    // Initialize navigation
    initializeNavigation();
    
    // Initialize page-specific functionality
    initializePageFunctionality();
    
    // Initialize form persistence
    initializeFormPersistence();
    
    console.log('App initialized for page:', currentPage);
}

// Get current page name
function getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.split('/').pop();
    return filename || 'index.html';
}

// Theme Management - Fixed and simplified
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');

    if (!themeToggle || !themeIcon) {
        console.log('Theme elements not found');
        return;
    }

    // Load theme from localStorage or default to light (matching your HTML default)
    let savedTheme;
    try {
        savedTheme = localStorage.getItem('theme') || 'light';
    } catch (e) {
        console.warn('localStorage not available, using default theme');
        savedTheme = 'light';
    }
    
    applyTheme(savedTheme);

    // Toggle theme on button click
    themeToggle.addEventListener('click', function() {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        
        try {
            localStorage.setItem('theme', next);
        } catch (e) {
            console.warn('Cannot save theme to localStorage');
        }
        
        console.log('Theme toggled to:', next);
    });
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    
    const themeIcon = document.getElementById('themeIcon');
    if (themeIcon) {
        themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
    
    console.log('Theme applied:', theme);
}

// Navigation Management - Fixed
function initializeNavigation() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    
    console.log('Initializing navigation...', { mobileMenuBtn: !!mobileMenuBtn, navLinks: !!navLinks });
    
    // Mobile menu toggle
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', function() {
            console.log('Mobile menu button clicked');
            navLinks.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                const isActive = navLinks.classList.contains('active');
                icon.className = isActive ? 'fas fa-times' : 'fas fa-bars';
                console.log('Mobile menu toggled:', isActive ? 'open' : 'closed');
            }
        });
        
        // Close mobile menu on link click
        navLinks.addEventListener('click', function(e) {
            if (e.target.tagName === 'A') {
                console.log('Navigation link clicked, closing mobile menu');
                navLinks.classList.remove('active');
                const icon = mobileMenuBtn.querySelector('i');
                if (icon) {
                    icon.className = 'fas fa-bars';
                }
            }
        });
    } else {
        console.warn('Mobile menu elements not found');
    }
    
    // Update active navigation link
    updateActiveNavLink();
}

function updateActiveNavLink() {
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPage = getCurrentPage();
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if ((currentPage === 'index.html' || currentPage === '') && href === 'index.html') {
            link.classList.add('active');
        } else if (href === currentPage) {
            link.classList.add('active');
        }
    });
}

// Page-specific functionality initialization
function initializePageFunctionality() {
    console.log('Initializing functionality for page:', currentPage);
    
    switch(currentPage) {
        case 'resume.html':
            initializeResumeGenerator();
            break;
        case 'cover.html':
            initializeCoverLetterGenerator();
            break;
        case 'contact.html':
            initializeContactForm();
            break;
        default:
            console.log('No specific functionality for this page');
    }
}

// Resume Generator Functionality
function initializeResumeGenerator() {
    console.log('Initializing resume generator...');
    
    const generateBtn = document.getElementById('generateResumeBtn');
    const copyBtn = document.getElementById('copyResumeBtn');
    const downloadBtn = document.getElementById('downloadResumeBtn');
    const resumeForm = document.getElementById('resumeForm');
    
    if (generateBtn) {
        generateBtn.addEventListener('click', generateResume);
    }
    
    if (copyBtn) {
        copyBtn.addEventListener('click', copyResumeToClipboard);
    }
    
    if (downloadBtn) {
        downloadBtn.addEventListener('click', downloadResume);
    }
    
    if (resumeForm) {
        resumeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            generateResume();
        });
    }
    
    // Load saved resume data
    loadResumeData();
    
    // Update button states initially
    updateButtonStates();
}

function generateResume() {
    console.log('Generating resume...');
    
    const fullName = document.getElementById('fullName')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    
    if (!fullName || !email) {
        showToast('Missing Required Fields', 'Please fill in your full name and email address.', 'error');
        return;
    }
    
    const resumeData = getResumeFormData();
    const resumeHTML = formatResumeAsHTML(resumeData);
    
    const previewContent = document.getElementById('resumePreview');
    if (previewContent) {
        previewContent.innerHTML = resumeHTML;
        console.log('Resume preview updated');
    } else {
        console.warn('Resume preview element not found');
    }
    
    isGenerated = true;
    updateButtonStates();
    
    showToast('Resume Generated!', 'Your resume has been generated successfully.');
}

function getResumeFormData() {
    return {
        fullName: document.getElementById('fullName')?.value || '',
        email: document.getElementById('email')?.value || '',
        phone: document.getElementById('phone')?.value || '',
        city: document.getElementById('city')?.value || '',
        state: document.getElementById('state')?.value || '',
        website: document.getElementById('website')?.value || '',
        summary: document.getElementById('summary')?.value || '',
        experience: document.getElementById('experience')?.value || '',
        education: document.getElementById('education')?.value || '',
        skills: document.getElementById('skills')?.value || '',
        additional: document.getElementById('additional')?.value || ''
    };
}

function formatResumeAsHTML(data) {
    let html = '<div class="resume-preview">';
    
    // Header
    if (data.fullName) {
        html += '<div class="resume-header">';
        html += `<h1 data-testid="preview-name">${escapeHtml(data.fullName)}</h1>`;
        
        if (data.email) {
            html += `<p data-testid="preview-contact">${escapeHtml(data.email)}`;
            if (data.phone) {
                html += ` | ${escapeHtml(data.phone)}`;
            }
            html += '</p>';
        }
        
        if (data.city || data.state) {
            html += `<p data-testid="preview-location">${escapeHtml(data.city)}${data.city && data.state ? ', ' : ''}${escapeHtml(data.state)}</p>`;
        }
        
        if (data.website) {
            html += `<p data-testid="preview-website">${escapeHtml(data.website)}</p>`;
        }
        
        html += '</div>';
    }
    
    // Sections
    if (data.summary) {
        html += '<h4>Professional Summary</h4>';
        html += `<p data-testid="preview-summary">${escapeHtml(data.summary)}</p>`;
    }
    
    if (data.experience) {
        html += '<h4>Work Experience</h4>';
        html += `<div data-testid="preview-experience">${escapeHtml(data.experience).replace(/\n/g, '<br>')}</div>`;
    }
    
    if (data.education) {
        html += '<h4>Education</h4>';
        html += `<div data-testid="preview-education">${escapeHtml(data.education).replace(/\n/g, '<br>')}</div>`;
    }
    
    if (data.skills) {
        html += '<h4>Skills</h4>';
        html += `<div data-testid="preview-skills">${escapeHtml(data.skills).replace(/\n/g, '<br>')}</div>`;
    }
    
    if (data.additional) {
        html += '<h4>Additional Information</h4>';
        html += `<div data-testid="preview-additional">${escapeHtml(data.additional).replace(/\n/g, '<br>')}</div>`;
    }
    
    html += '</div>';
    return html;
}

function formatResumeAsText(data) {
    let resume = '';
    
    // Header
    if (data.fullName) {
        resume += `${data.fullName}\n`;
        resume += '='.repeat(data.fullName.length) + '\n\n';
    }
    
    if (data.email) resume += `Email: ${data.email}\n`;
    if (data.phone) resume += `Phone: ${data.phone}\n`;
    if (data.city || data.state) resume += `Location: ${data.city}${data.city && data.state ? ', ' : ''}${data.state}\n`;
    if (data.website) resume += `Website: ${data.website}\n`;
    resume += '\n';

    if (data.summary) {
        resume += 'PROFESSIONAL SUMMARY\n';
        resume += '-'.repeat(20) + '\n';
        resume += `${data.summary}\n\n`;
    }

    if (data.experience) {
        resume += 'WORK EXPERIENCE\n';
        resume += '-'.repeat(15) + '\n';
        resume += `${data.experience}\n\n`;
    }

    if (data.education) {
        resume += 'EDUCATION\n';
        resume += '-'.repeat(9) + '\n';
        resume += `${data.education}\n\n`;
    }

    if (data.skills) {
        resume += 'SKILLS\n';
        resume += '-'.repeat(6) + '\n';
        resume += `${data.skills}\n\n`;
    }

    if (data.additional) {
        resume += 'ADDITIONAL INFORMATION\n';
        resume += '-'.repeat(22) + '\n';
        resume += `${data.additional}\n`;
    }

    return resume;
}

async function copyResumeToClipboard() {
    if (!isGenerated) {
        showToast('Generate First', 'Please generate your resume first.', 'error');
        return;
    }
    
    const resumeData = getResumeFormData();
    const resumeText = formatResumeAsText(resumeData);
    
    try {
        await navigator.clipboard.writeText(resumeText);
        showToast('Copied to Clipboard!', 'Your resume has been copied to clipboard.');
    } catch (err) {
        console.error('Copy failed:', err);
        showToast('Copy Failed', 'Unable to copy to clipboard. Please try again.', 'error');
    }
}

function downloadResume() {
    if (!isGenerated) {
        showToast('Generate First', 'Please generate your resume first.', 'error');
        return;
    }
    
    const resumeData = getResumeFormData();
    const resumeText = formatResumeAsText(resumeData);
    
    const blob = new Blob([resumeText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resume.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Resume Downloaded!', 'Your resume has been downloaded as resume.txt');
}

// Cover Letter Generator Functionality
function initializeCoverLetterGenerator() {
    console.log('Initializing cover letter generator...');
    
    const generateBtn = document.getElementById('generateCoverBtn');
    const copyBtn = document.getElementById('copyCoverBtn');
    const downloadBtn = document.getElementById('downloadCoverBtn');
    const coverForm = document.getElementById('coverForm');
    
    if (generateBtn) {
        generateBtn.addEventListener('click', generateCoverLetter);
    }
    
    if (copyBtn) {
        copyBtn.addEventListener('click', copyCoverLetterToClipboard);
    }
    
    if (downloadBtn) {
        downloadBtn.addEventListener('click', downloadCoverLetter);
    }
    
    if (coverForm) {
        coverForm.addEventListener('submit', function(e) {
            e.preventDefault();
            generateCoverLetter();
        });
    }
    
    // Set default date
    const dateInput = document.getElementById('date');
    if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }
    
    // Load saved cover letter data
    loadCoverLetterData();
    
    // Update button states initially
    updateButtonStates();
}

function generateCoverLetter() {
    console.log('Generating cover letter...');
    
    const coverFullName = document.getElementById('coverFullName')?.value.trim();
    const coverEmail = document.getElementById('coverEmail')?.value.trim();
    const companyName = document.getElementById('companyName')?.value.trim();
    const jobTitle = document.getElementById('jobTitle')?.value.trim();
    
    if (!coverFullName || !coverEmail || !companyName || !jobTitle) {
        showToast('Missing Required Fields', 'Please fill in your name, email, company name, and position title.', 'error');
        return;
    }
    
    const coverData = getCoverLetterFormData();
    const coverHTML = formatCoverLetterAsHTML(coverData);
    
    const previewContent = document.getElementById('coverPreview');
    if (previewContent) {
        previewContent.innerHTML = coverHTML;
        console.log('Cover letter preview updated');
    } else {
        console.warn('Cover letter preview element not found');
    }
    
    isGenerated = true;
    updateButtonStates();
    
    showToast('Cover Letter Generated!', 'Your cover letter has been generated successfully.');
}

function getCoverLetterFormData() {
    return {
        coverFullName: document.getElementById('coverFullName')?.value || '',
        coverEmail: document.getElementById('coverEmail')?.value || '',
        coverPhone: document.getElementById('coverPhone')?.value || '',
        coverAddress: document.getElementById('coverAddress')?.value || '',
        date: document.getElementById('date')?.value || '',
        recipientName: document.getElementById('recipientName')?.value || '',
        companyName: document.getElementById('companyName')?.value || '',
        companyAddress: document.getElementById('companyAddress')?.value || '',
        jobTitle: document.getElementById('jobTitle')?.value || '',
        introduction: document.getElementById('introduction')?.value || '',
        body: document.getElementById('body')?.value || '',
        closing: document.getElementById('closing')?.value || ''
    };
}

function formatCoverLetterAsHTML(data) {
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const dateObj = new Date(dateStr);
        return dateObj.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };
    
    let html = '<div class="cover-preview" style="font-family: \'Times New Roman\', serif; line-height: 1.6;">';
    
    // Your address
    if (data.coverFullName || data.coverAddress) {
        html += '<div style="margin-bottom: 2rem;">';
        if (data.coverFullName) html += `<div data-testid="preview-cover-name"><strong>${escapeHtml(data.coverFullName)}</strong></div>`;
        if (data.coverAddress) html += `<div data-testid="preview-cover-address">${escapeHtml(data.coverAddress).replace(/\n/g, '<br>')}</div>`;
        if (data.coverEmail) html += `<div data-testid="preview-cover-email">${escapeHtml(data.coverEmail)}</div>`;
        if (data.coverPhone) html += `<div data-testid="preview-cover-phone">${escapeHtml(data.coverPhone)}</div>`;
        html += '</div>';
    }
    
    // Date
    if (data.date) {
        html += `<div style="margin-bottom: 2rem;" data-testid="preview-date">${formatDate(data.date)}</div>`;
    }
    
    // Company address
    if (data.companyAddress || data.companyName) {
        html += '<div style="margin-bottom: 2rem;">';
        if (data.recipientName) html += `<div data-testid="preview-recipient">${escapeHtml(data.recipientName)}</div>`;
        if (data.companyName) html += `<div data-testid="preview-company">${escapeHtml(data.companyName)}</div>`;
        if (data.companyAddress) html += `<div data-testid="preview-company-address">${escapeHtml(data.companyAddress).replace(/\n/g, '<br>')}</div>`;
        html += '</div>';
    }
    
    // Subject line
    if (data.jobTitle) {
        html += `<div style="margin-bottom: 1.5rem;" data-testid="preview-subject"><strong>Re: ${escapeHtml(data.jobTitle)} Position</strong></div>`;
    }
    
    // Salutation
    const greeting = data.recipientName ? `Dear ${escapeHtml(data.recipientName)},` : 'Dear Hiring Manager,';
    html += `<div style="margin-bottom: 1.5rem;" data-testid="preview-greeting">${greeting}</div>`;
    
    // Body paragraphs
    if (data.introduction) {
        html += `<p style="margin-bottom: 1.5rem;" data-testid="preview-introduction">${escapeHtml(data.introduction)}</p>`;
    }
    if (data.body) {
        html += '<div style="margin-bottom: 1.5rem;" data-testid="preview-body">';
        const paragraphs = data.body.split('\n\n');
        paragraphs.forEach(paragraph => {
            if (paragraph.trim()) {
                html += `<p style="margin-bottom: 1.5rem;">${escapeHtml(paragraph)}</p>`;
            }
        });
        html += '</div>';
    }
    if (data.closing) {
        html += `<p style="margin-bottom: 1.5rem;" data-testid="preview-closing">${escapeHtml(data.closing)}</p>`;
    }
    
    // Sign-off
    html += '<div style="margin-top: 2rem;">';
    html += '<div>Sincerely,</div>';
    html += `<div style="margin-top: 3rem;" data-testid="preview-signature">${escapeHtml(data.coverFullName) || ''}</div>`;
    html += '</div>';
    
    html += '</div>';
    return html;
}

function formatCoverLetterAsText(data) {
    let cover = '';
    
    // Your address
    if (data.coverFullName) cover += `${data.coverFullName}\n`;
    if (data.coverAddress) cover += `${data.coverAddress}\n`;
    if (data.coverEmail) cover += `${data.coverEmail}\n`;
    if (data.coverPhone) cover += `${data.coverPhone}\n`;
    cover += '\n';

    // Date
    if (data.date) {
        const dateObj = new Date(data.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        cover += `${formattedDate}\n\n`;
    }

    // Company address
    if (data.recipientName) cover += `${data.recipientName}\n`;
    if (data.companyName) cover += `${data.companyName}\n`;
    if (data.companyAddress) cover += `${data.companyAddress}\n`;
    cover += '\n';

    // Subject/Re line
    if (data.jobTitle) cover += `Re: ${data.jobTitle} Position\n\n`;

    // Salutation
    const greeting = data.recipientName ? `Dear ${data.recipientName},` : 'Dear Hiring Manager,';
    cover += `${greeting}\n\n`;

    // Body paragraphs
    if (data.introduction) cover += `${data.introduction}\n\n`;
    if (data.body) cover += `${data.body.replace(/\n\n/g, '\n\n')}\n\n`;
    if (data.closing) cover += `${data.closing}\n\n`;

    // Sign-off
    cover += 'Sincerely,\n\n\n';
    cover += `${data.coverFullName}\n`;

    return cover;
}

async function copyCoverLetterToClipboard() {
    if (!isGenerated) {
        showToast('Generate First', 'Please generate your cover letter first.', 'error');
        return;
    }
    
    const coverData = getCoverLetterFormData();
    const coverText = formatCoverLetterAsText(coverData);
    
    try {
        await navigator.clipboard.writeText(coverText);
        showToast('Copied to Clipboard!', 'Your cover letter has been copied to clipboard.');
    } catch (err) {
        console.error('Copy failed:', err);
        showToast('Copy Failed', 'Unable to copy to clipboard. Please try again.', 'error');
    }
}

function downloadCoverLetter() {
    if (!isGenerated) {
        showToast('Generate First', 'Please generate your cover letter first.', 'error');
        return;
    }
    
    const coverData = getCoverLetterFormData();
    const coverText = formatCoverLetterAsText(coverData);
    
    const blob = new Blob([coverText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cover-letter.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Cover Letter Downloaded!', 'Your cover letter has been downloaded as cover-letter.txt');
}

// Contact Form Functionality
function initializeContactForm() {
    console.log('Initializing contact form...');
    
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactFormSubmit);
    }
}

async function handleContactFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        contactName: document.getElementById('contactName')?.value.trim(),
        contactEmail: document.getElementById('contactEmail')?.value.trim(),
        contactSubject: document.getElementById('contactSubject')?.value.trim(),
        contactMessage: document.getElementById('contactMessage')?.value.trim()
    };
    
    if (!formData.contactName || !formData.contactEmail || !formData.contactSubject || !formData.contactMessage) {
        showToast('Missing Required Fields', 'Please fill in all required fields.', 'error');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
    
    try {
        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        showToast('Message Sent Successfully!', 'Thank you for contacting us. We\'ll get back to you as soon as possible.');
        
        // Reset form
        e.target.reset();
        
    } catch (error) {
        console.error('Form submission error:', error);
        showToast('Failed to Send Message', 'There was an error sending your message. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// Form Persistence - With error handling
function initializeFormPersistence() {
    try {
        // Save form data as user types
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                if (input.id) {
                    input.addEventListener('input', function() {
                        const key = `${currentPage}_${this.id}`;
                        try {
                            localStorage.setItem(key, this.value);
                        } catch (e) {
                            console.warn('Cannot save to localStorage:', e);
                        }
                    });
                }
            });
        });
    } catch (error) {
        console.warn('Form persistence not available:', error);
    }
}

function loadResumeData() {
    const fields = ['fullName', 'email', 'phone', 'city', 'state', 'website', 'summary', 'experience', 'education', 'skills', 'additional'];
    fields.forEach(field => {
        const element = document.getElementById(field);
        if (element) {
            try {
                const saved = localStorage.getItem(`resume.html_${field}`);
                if (saved) {
                    element.value = saved;
                }
            } catch (e) {
                console.warn('Cannot load from localStorage:', e);
            }
        }
    });
}

function loadCoverLetterData() {
    const fields = ['coverFullName', 'coverEmail', 'coverPhone', 'coverAddress', 'date', 'recipientName', 'companyName', 'companyAddress', 'jobTitle', 'introduction', 'body', 'closing'];
    fields.forEach(field => {
        const element = document.getElementById(field);
        if (element) {
            try {
                const saved = localStorage.getItem(`cover.html_${field}`);
                if (saved) {
                    element.value = saved;
                }
            } catch (e) {
                console.warn('Cannot load from localStorage:', e);
            }
        }
    });
}

// Utility Functions
function updateButtonStates() {
    const copyBtn = document.getElementById('copyResumeBtn') || document.getElementById('copyCoverBtn');
    const downloadBtn = document.getElementById('downloadResumeBtn') || document.getElementById('downloadCoverBtn');
    
    if (copyBtn) {
        copyBtn.disabled = !isGenerated;
        copyBtn.style.opacity = isGenerated ? '1' : '0.6';
    }
    if (downloadBtn) {
        downloadBtn.disabled = !isGenerated;
        downloadBtn.style.opacity = isGenerated ? '1' : '0.6';
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Toast Notification System - Simplified and more reliable
function showToast(title, description, type = 'success') {
    // Remove existing toasts
    const existingToasts = document.querySelectorAll('.toast');
    existingToasts.forEach(toast => {
        if (toast.parentNode) {
            toast.remove();
        }
    });
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Basic styling for toast
    Object.assign(toast.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: type === 'error' ? '#dc3545' : '#28a745',
        color: 'white',
        padding: '15px 20px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        zIndex: '10000',
        maxWidth: '400px',
        transform: 'translateX(400px)',
        transition: 'transform 0.3s ease',
        fontFamily: 'Inter, sans-serif'
    });
    
    toast.innerHTML = `
        <div style="font-weight: 600; margin-bottom: 4px;">${escapeHtml(title)}</div>
        <div style="font-size: 14px; opacity: 0.9;">${escapeHtml(description)}</div>
    `;
    
    document.body.appendChild(toast);
    
    // Show toast with animation
    setTimeout(() => {
        toast.style.transform = 'translateX(0)';
    }, 100);
    
    // Hide and remove toast
    setTimeout(() => {
        toast.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }, 4000);
    
    console.log(`Toast: ${type} - ${title} - ${description}`);
}















// // Global Variables and State
// let isGenerated = false;
// let currentPage = '';

// // Initialize the application
// document.addEventListener('DOMContentLoaded', function() {
//     initializeApp();
// });

// function initializeApp() {
//     // Set current page
//     currentPage = getCurrentPage();
    
//     // Initialize theme
//     initializeTheme();
    
//     // Initialize navigation
//     initializeNavigation();
    
//     // Initialize Google Analytics
//     initializeAnalytics();
    
//     // Initialize page-specific functionality
//     initializePageFunctionality();
    
//     // Initialize form persistence
//     initializeFormPersistence();
// }

// // Get current page name
// function getCurrentPage() {
//     const path = window.location.pathname;
//     const filename = path.split('/').pop();
//     return filename || 'index.html';
// }

// // Theme Management
// document.addEventListener('DOMContentLoaded', function() {
//     const themeToggle = document.getElementById('themeToggle');
//     const themeIcon = document.getElementById('themeIcon');

//     if (!themeToggle || !themeIcon) return;

//     // Load theme from localStorage or default to dark
//     const savedTheme = localStorage.getItem('theme') || 'dark';
//     applyTheme(savedTheme);

//     // Toggle theme on button click
//     themeToggle.addEventListener('click', function() {
//         const current = document.documentElement.getAttribute('data-theme');
//         const next = current === 'dark' ? 'light' : 'dark';
//         applyTheme(next);
//         localStorage.setItem('theme', next);
//     });

//     function applyTheme(theme) {
//         document.documentElement.setAttribute('data-theme', theme);
//         themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
//     }
// });


// function applyTheme(theme) {
//     document.documentElement.setAttribute('data-theme', theme);
//     localStorage.setItem('theme', theme);
    
//     const themeIcon = document.getElementById('themeIcon');
//     if (themeIcon) {
//         themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
//     }
// }

// // Navigation Management
// function initializeNavigation() {
//     const mobileMenuBtn = document.getElementById('mobileMenuBtn');
//     const navLinks = document.getElementById('navLinks');
    
//     // Mobile menu toggle
//     if (mobileMenuBtn && navLinks) {
//         mobileMenuBtn.addEventListener('click', function() {
//             navLinks.classList.toggle('active');
//             const icon = mobileMenuBtn.querySelector('i');
//             if (icon) {
//                 icon.className = navLinks.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
//             }
//         });
        
//         // Close mobile menu on link click
//         navLinks.addEventListener('click', function(e) {
//             if (e.target.tagName === 'A') {
//                 navLinks.classList.remove('active');
//                 const icon = mobileMenuBtn.querySelector('i');
//                 if (icon) {
//                     icon.className = 'fas fa-bars';
//                 }
//             }
//         });
//     }
    
//     // Update active navigation link
//     updateActiveNavLink();
// }

// function updateActiveNavLink() {
//     const navLinks = document.querySelectorAll('.nav-link');
//     const currentPage = getCurrentPage();
    
//     navLinks.forEach(link => {
//         link.classList.remove('active');
//         const href = link.getAttribute('href');
//         if ((currentPage === 'index.html' || currentPage === '') && href === 'index.html') {
//             link.classList.add('active');
//         } else if (href === currentPage) {
//             link.classList.add('active');
//         }
//     });
// }

// // Google Analytics Integration
// function initializeAnalytics() {
//     // This will be replaced with actual GA implementation when user provides the key
//     if (typeof gtag !== 'undefined') {
//         trackPageView(window.location.pathname);
//     }
// }

// function trackPageView(url) {
//     if (typeof gtag !== 'undefined') {
//         gtag('config', 'GA_MEASUREMENT_ID', {
//             page_path: url
//         });
//     }
// }

// function trackEvent(action, category, label, value) {
//     if (typeof gtag !== 'undefined') {
//         gtag('event', action, {
//             event_category: category,
//             event_label: label,
//             value: value,
//         });
//     }
//     console.log('Event tracked:', { action, category, label, value });
// }

// // Page-specific functionality initialization
// function initializePageFunctionality() {
//     switch(currentPage) {
//         case 'resume.html':
//             initializeResumeGenerator();
//             break;
//         case 'cover.html':
//             initializeCoverLetterGenerator();
//             break;
//         case 'contact.html':
//             initializeContactForm();
//             break;
//     }
// }

// // Resume Generator Functionality
// function initializeResumeGenerator() {
//     const generateBtn = document.getElementById('generateResumeBtn');
//     const copyBtn = document.getElementById('copyResumeBtn');
//     const downloadBtn = document.getElementById('downloadResumeBtn');
//     const resumeForm = document.getElementById('resumeForm');
    
//     if (generateBtn) {
//         generateBtn.addEventListener('click', generateResume);
//     }
    
//     if (copyBtn) {
//         copyBtn.addEventListener('click', copyResumeToClipboard);
//     }
    
//     if (downloadBtn) {
//         downloadBtn.addEventListener('click', downloadResume);
//     }
    
//     if (resumeForm) {
//         resumeForm.addEventListener('submit', function(e) {
//             e.preventDefault();
//             generateResume();
//         });
//     }
    
//     // Load saved resume data
//     loadResumeData();
// }

// function generateResume() {
//     const fullName = document.getElementById('fullName')?.value.trim();
//     const email = document.getElementById('email')?.value.trim();
    
//     if (!fullName || !email) {
//         showToast('Missing Required Fields', 'Please fill in your full name and email address.', 'error');
//         return;
//     }
    
//     const resumeData = getResumeFormData();
//     const resumeHTML = formatResumeAsHTML(resumeData);
    
//     const previewContent = document.getElementById('resumePreview');
//     if (previewContent) {
//         previewContent.innerHTML = resumeHTML;
//     }
    
//     isGenerated = true;
//     updateButtonStates();
    
//     trackEvent('generate_resume', 'document', 'resume_generator');
//     showToast('Resume Generated!', 'Your resume has been generated successfully.');
// }

// function getResumeFormData() {
//     return {
//         fullName: document.getElementById('fullName')?.value || '',
//         email: document.getElementById('email')?.value || '',
//         phone: document.getElementById('phone')?.value || '',
//         city: document.getElementById('city')?.value || '',
//         state: document.getElementById('state')?.value || '',
//         website: document.getElementById('website')?.value || '',
//         summary: document.getElementById('summary')?.value || '',
//         experience: document.getElementById('experience')?.value || '',
//         education: document.getElementById('education')?.value || '',
//         skills: document.getElementById('skills')?.value || '',
//         additional: document.getElementById('additional')?.value || ''
//     };
// }

// function formatResumeAsHTML(data) {
//     let html = '<div class="resume-preview">';
    
//     // Header
//     if (data.fullName) {
//         html += '<div class="resume-header">';
//         html += `<h1 data-testid="preview-name">${escapeHtml(data.fullName)}</h1>`;
        
//         if (data.email) {
//             html += `<p data-testid="preview-contact">${escapeHtml(data.email)}`;
//             if (data.phone) {
//                 html += ` | ${escapeHtml(data.phone)}`;
//             }
//             html += '</p>';
//         }
        
//         if (data.city || data.state) {
//             html += `<p data-testid="preview-location">${escapeHtml(data.city)}${data.city && data.state ? ', ' : ''}${escapeHtml(data.state)}</p>`;
//         }
        
//         if (data.website) {
//             html += `<p data-testid="preview-website">${escapeHtml(data.website)}</p>`;
//         }
        
//         html += '</div>';
//     }
    
//     // Sections
//     if (data.summary) {
//         html += '<h4>Professional Summary</h4>';
//         html += `<p data-testid="preview-summary">${escapeHtml(data.summary)}</p>`;
//     }
    
//     if (data.experience) {
//         html += '<h4>Work Experience</h4>';
//         html += `<div data-testid="preview-experience">${escapeHtml(data.experience).replace(/\n/g, '<br>')}</div>`;
//     }
    
//     if (data.education) {
//         html += '<h4>Education</h4>';
//         html += `<div data-testid="preview-education">${escapeHtml(data.education).replace(/\n/g, '<br>')}</div>`;
//     }
    
//     if (data.skills) {
//         html += '<h4>Skills</h4>';
//         html += `<div data-testid="preview-skills">${escapeHtml(data.skills).replace(/\n/g, '<br>')}</div>`;
//     }
    
//     if (data.additional) {
//         html += '<h4>Additional Information</h4>';
//         html += `<div data-testid="preview-additional">${escapeHtml(data.additional).replace(/\n/g, '<br>')}</div>`;
//     }
    
//     html += '</div>';
//     return html;
// }

// function formatResumeAsText(data) {
//     let resume = '';
    
//     // Header
//     if (data.fullName) {
//         resume += `${data.fullName}\n`;
//         resume += '='.repeat(data.fullName.length) + '\n\n';
//     }
    
//     if (data.email) resume += `Email: ${data.email}\n`;
//     if (data.phone) resume += `Phone: ${data.phone}\n`;
//     if (data.city || data.state) resume += `Location: ${data.city}${data.city && data.state ? ', ' : ''}${data.state}\n`;
//     if (data.website) resume += `Website: ${data.website}\n`;
//     resume += '\n';

//     if (data.summary) {
//         resume += 'PROFESSIONAL SUMMARY\n';
//         resume += '-'.repeat(20) + '\n';
//         resume += `${data.summary}\n\n`;
//     }

//     if (data.experience) {
//         resume += 'WORK EXPERIENCE\n';
//         resume += '-'.repeat(15) + '\n';
//         resume += `${data.experience}\n\n`;
//     }

//     if (data.education) {
//         resume += 'EDUCATION\n';
//         resume += '-'.repeat(9) + '\n';
//         resume += `${data.education}\n\n`;
//     }

//     if (data.skills) {
//         resume += 'SKILLS\n';
//         resume += '-'.repeat(6) + '\n';
//         resume += `${data.skills}\n\n`;
//     }

//     if (data.additional) {
//         resume += 'ADDITIONAL INFORMATION\n';
//         resume += '-'.repeat(22) + '\n';
//         resume += `${data.additional}\n`;
//     }

//     return resume;
// }

// async function copyResumeToClipboard() {
//     if (!isGenerated) return;
    
//     const resumeData = getResumeFormData();
//     const resumeText = formatResumeAsText(resumeData);
    
//     try {
//         await navigator.clipboard.writeText(resumeText);
//         trackEvent('copy_resume', 'document', 'clipboard');
//         showToast('Copied to Clipboard!', 'Your resume has been copied to clipboard.');
//     } catch (err) {
//         showToast('Copy Failed', 'Unable to copy to clipboard. Please try again.', 'error');
//     }
// }

// function downloadResume() {
//     if (!isGenerated) return;
    
//     const resumeData = getResumeFormData();
//     const resumeText = formatResumeAsText(resumeData);
    
//     const blob = new Blob([resumeText], { type: 'text/plain' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = 'resume.txt';
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
    
//     trackEvent('download_resume', 'document', 'txt_file');
//     showToast('Resume Downloaded!', 'Your resume has been downloaded as resume.txt');
// }

// // Cover Letter Generator Functionality
// function initializeCoverLetterGenerator() {
//     const generateBtn = document.getElementById('generateCoverBtn');
//     const copyBtn = document.getElementById('copyCoverBtn');
//     const downloadBtn = document.getElementById('downloadCoverBtn');
//     const coverForm = document.getElementById('coverForm');
    
//     if (generateBtn) {
//         generateBtn.addEventListener('click', generateCoverLetter);
//     }
    
//     if (copyBtn) {
//         copyBtn.addEventListener('click', copyCoverLetterToClipboard);
//     }
    
//     if (downloadBtn) {
//         downloadBtn.addEventListener('click', downloadCoverLetter);
//     }
    
//     if (coverForm) {
//         coverForm.addEventListener('submit', function(e) {
//             e.preventDefault();
//             generateCoverLetter();
//         });
//     }
    
//     // Set default date
//     const dateInput = document.getElementById('date');
//     if (dateInput && !dateInput.value) {
//         dateInput.value = new Date().toISOString().split('T')[0];
//     }
    
//     // Load saved cover letter data
//     loadCoverLetterData();
// }

// function generateCoverLetter() {
//     const coverFullName = document.getElementById('coverFullName')?.value.trim();
//     const coverEmail = document.getElementById('coverEmail')?.value.trim();
//     const companyName = document.getElementById('companyName')?.value.trim();
//     const jobTitle = document.getElementById('jobTitle')?.value.trim();
    
//     if (!coverFullName || !coverEmail || !companyName || !jobTitle) {
//         showToast('Missing Required Fields', 'Please fill in your name, email, company name, and position title.', 'error');
//         return;
//     }
    
//     const coverData = getCoverLetterFormData();
//     const coverHTML = formatCoverLetterAsHTML(coverData);
    
//     const previewContent = document.getElementById('coverPreview');
//     if (previewContent) {
//         previewContent.innerHTML = coverHTML;
//     }
    
//     isGenerated = true;
//     updateButtonStates();
    
//     trackEvent('generate_cover_letter', 'document', 'cover_letter_generator');
//     showToast('Cover Letter Generated!', 'Your cover letter has been generated successfully.');
// }

// function getCoverLetterFormData() {
//     return {
//         coverFullName: document.getElementById('coverFullName')?.value || '',
//         coverEmail: document.getElementById('coverEmail')?.value || '',
//         coverPhone: document.getElementById('coverPhone')?.value || '',
//         coverAddress: document.getElementById('coverAddress')?.value || '',
//         date: document.getElementById('date')?.value || '',
//         recipientName: document.getElementById('recipientName')?.value || '',
//         companyName: document.getElementById('companyName')?.value || '',
//         companyAddress: document.getElementById('companyAddress')?.value || '',
//         jobTitle: document.getElementById('jobTitle')?.value || '',
//         introduction: document.getElementById('introduction')?.value || '',
//         body: document.getElementById('body')?.value || '',
//         closing: document.getElementById('closing')?.value || ''
//     };
// }

// function formatCoverLetterAsHTML(data) {
//     const formatDate = (dateStr) => {
//         if (!dateStr) return '';
//         const dateObj = new Date(dateStr);
//         return dateObj.toLocaleDateString('en-US', { 
//             year: 'numeric', 
//             month: 'long', 
//             day: 'numeric' 
//         });
//     };
    
//     let html = '<div class="cover-preview" style="font-family: \'Times New Roman\', serif; line-height: 1.6;">';
    
//     // Your address
//     if (data.coverFullName || data.coverAddress) {
//         html += '<div style="margin-bottom: 2rem;">';
//         if (data.coverFullName) html += `<div data-testid="preview-cover-name"><strong>${escapeHtml(data.coverFullName)}</strong></div>`;
//         if (data.coverAddress) html += `<div data-testid="preview-cover-address">${escapeHtml(data.coverAddress).replace(/\n/g, '<br>')}</div>`;
//         if (data.coverEmail) html += `<div data-testid="preview-cover-email">${escapeHtml(data.coverEmail)}</div>`;
//         if (data.coverPhone) html += `<div data-testid="preview-cover-phone">${escapeHtml(data.coverPhone)}</div>`;
//         html += '</div>';
//     }
    
//     // Date
//     if (data.date) {
//         html += `<div style="margin-bottom: 2rem;" data-testid="preview-date">${formatDate(data.date)}</div>`;
//     }
    
//     // Company address
//     if (data.companyAddress || data.companyName) {
//         html += '<div style="margin-bottom: 2rem;">';
//         if (data.recipientName) html += `<div data-testid="preview-recipient">${escapeHtml(data.recipientName)}</div>`;
//         if (data.companyName) html += `<div data-testid="preview-company">${escapeHtml(data.companyName)}</div>`;
//         if (data.companyAddress) html += `<div data-testid="preview-company-address">${escapeHtml(data.companyAddress).replace(/\n/g, '<br>')}</div>`;
//         html += '</div>';
//     }
    
//     // Subject line
//     if (data.jobTitle) {
//         html += `<div style="margin-bottom: 1.5rem;" data-testid="preview-subject"><strong>Re: ${escapeHtml(data.jobTitle)} Position</strong></div>`;
//     }
    
//     // Salutation
//     const greeting = data.recipientName ? `Dear ${escapeHtml(data.recipientName)},` : 'Dear Hiring Manager,';
//     html += `<div style="margin-bottom: 1.5rem;" data-testid="preview-greeting">${greeting}</div>`;
    
//     // Body paragraphs
//     if (data.introduction) {
//         html += `<p style="margin-bottom: 1.5rem;" data-testid="preview-introduction">${escapeHtml(data.introduction)}</p>`;
//     }
//     if (data.body) {
//         html += '<div style="margin-bottom: 1.5rem;" data-testid="preview-body">';
//         const paragraphs = data.body.split('\n\n');
//         paragraphs.forEach(paragraph => {
//             if (paragraph.trim()) {
//                 html += `<p style="margin-bottom: 1.5rem;">${escapeHtml(paragraph)}</p>`;
//             }
//         });
//         html += '</div>';
//     }
//     if (data.closing) {
//         html += `<p style="margin-bottom: 1.5rem;" data-testid="preview-closing">${escapeHtml(data.closing)}</p>`;
//     }
    
//     // Sign-off
//     html += '<div style="margin-top: 2rem;">';
//     html += '<div>Sincerely,</div>';
//     html += `<div style="margin-top: 3rem;" data-testid="preview-signature">${escapeHtml(data.coverFullName) || ''}</div>`;
//     html += '</div>';
    
//     html += '</div>';
//     return html;
// }

// function formatCoverLetterAsText(data) {
//     let cover = '';
    
//     // Your address
//     if (data.coverFullName) cover += `${data.coverFullName}\n`;
//     if (data.coverAddress) cover += `${data.coverAddress}\n`;
//     if (data.coverEmail) cover += `${data.coverEmail}\n`;
//     if (data.coverPhone) cover += `${data.coverPhone}\n`;
//     cover += '\n';

//     // Date
//     if (data.date) {
//         const dateObj = new Date(data.date);
//         const formattedDate = dateObj.toLocaleDateString('en-US', { 
//             year: 'numeric', 
//             month: 'long', 
//             day: 'numeric' 
//         });
//         cover += `${formattedDate}\n\n`;
//     }

//     // Company address
//     if (data.recipientName) cover += `${data.recipientName}\n`;
//     if (data.companyName) cover += `${data.companyName}\n`;
//     if (data.companyAddress) cover += `${data.companyAddress}\n`;
//     cover += '\n';

//     // Subject/Re line
//     if (data.jobTitle) cover += `Re: ${data.jobTitle} Position\n\n`;

//     // Salutation
//     const greeting = data.recipientName ? `Dear ${data.recipientName},` : 'Dear Hiring Manager,';
//     cover += `${greeting}\n\n`;

//     // Body paragraphs
//     if (data.introduction) cover += `${data.introduction}\n\n`;
//     if (data.body) cover += `${data.body.replace(/\n\n/g, '\n\n')}\n\n`;
//     if (data.closing) cover += `${data.closing}\n\n`;

//     // Sign-off
//     cover += 'Sincerely,\n\n\n';
//     cover += `${data.coverFullName}\n`;

//     return cover;
// }

// async function copyCoverLetterToClipboard() {
//     if (!isGenerated) return;
    
//     const coverData = getCoverLetterFormData();
//     const coverText = formatCoverLetterAsText(coverData);
    
//     try {
//         await navigator.clipboard.writeText(coverText);
//         trackEvent('copy_cover_letter', 'document', 'clipboard');
//         showToast('Copied to Clipboard!', 'Your cover letter has been copied to clipboard.');
//     } catch (err) {
//         showToast('Copy Failed', 'Unable to copy to clipboard. Please try again.', 'error');
//     }
// }

// function downloadCoverLetter() {
//     if (!isGenerated) return;
    
//     const coverData = getCoverLetterFormData();
//     const coverText = formatCoverLetterAsText(coverData);
    
//     const blob = new Blob([coverText], { type: 'text/plain' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = 'cover-letter.txt';
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
    
//     trackEvent('download_cover_letter', 'document', 'txt_file');
//     showToast('Cover Letter Downloaded!', 'Your cover letter has been downloaded as cover-letter.txt');
// }

// // Contact Form Functionality
// function initializeContactForm() {
//     const contactForm = document.getElementById('contactForm');
//     if (contactForm) {
//         contactForm.addEventListener('submit', handleContactFormSubmit);
//     }
// }

// async function handleContactFormSubmit(e) {
//     e.preventDefault();
    
//     const formData = {
//         contactName: document.getElementById('contactName')?.value.trim(),
//         contactEmail: document.getElementById('contactEmail')?.value.trim(),
//         contactSubject: document.getElementById('contactSubject')?.value.trim(),
//         contactMessage: document.getElementById('contactMessage')?.value.trim()
//     };
    
//     if (!formData.contactName || !formData.contactEmail || !formData.contactSubject || !formData.contactMessage) {
//         showToast('Missing Required Fields', 'Please fill in all required fields.', 'error');
//         return;
//     }
    
//     const submitBtn = e.target.querySelector('button[type="submit"]');
//     const originalText = submitBtn.innerHTML;
    
//     // Show loading state
//     submitBtn.disabled = true;
//     submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
    
//     try {
//         // Simulate form submission
//         await new Promise(resolve => setTimeout(resolve, 1000));
        
//         trackEvent('contact_form_submit', 'engagement', 'contact_page');
//         showToast('Message Sent Successfully!', 'Thank you for contacting us. We\'ll get back to you as soon as possible.');
        
//         // Reset form
//         e.target.reset();
        
//     } catch (error) {
//         showToast('Failed to Send Message', 'There was an error sending your message. Please try again.', 'error');
//     } finally {
//         submitBtn.disabled = false;
//         submitBtn.innerHTML = originalText;
//     }
// }

// // Form Persistence
// function initializeFormPersistence() {
//     // Save form data as user types
//     const forms = document.querySelectorAll('form');
//     forms.forEach(form => {
//         const inputs = form.querySelectorAll('input, textarea, select');
//         inputs.forEach(input => {
//             input.addEventListener('input', function() {
//                 const key = `${currentPage}_${this.id}`;
//                 localStorage.setItem(key, this.value);
//             });
//         });
//     });
// }

// function loadResumeData() {
//     const fields = ['fullName', 'email', 'phone', 'city', 'state', 'website', 'summary', 'experience', 'education', 'skills', 'additional'];
//     fields.forEach(field => {
//         const element = document.getElementById(field);
//         const saved = localStorage.getItem(`resume.html_${field}`);
//         if (element && saved) {
//             element.value = saved;
//         }
//     });
// }

// function loadCoverLetterData() {
//     const fields = ['coverFullName', 'coverEmail', 'coverPhone', 'coverAddress', 'date', 'recipientName', 'companyName', 'companyAddress', 'jobTitle', 'introduction', 'body', 'closing'];
//     fields.forEach(field => {
//         const element = document.getElementById(field);
//         const saved = localStorage.getItem(`cover.html_${field}`);
//         if (element && saved) {
//             element.value = saved;
//         }
//     });
// }

// // Utility Functions
// function updateButtonStates() {
//     const copyBtn = document.getElementById('copyResumeBtn') || document.getElementById('copyCoverBtn');
//     const downloadBtn = document.getElementById('downloadResumeBtn') || document.getElementById('downloadCoverBtn');
    
//     if (copyBtn) copyBtn.disabled = !isGenerated;
//     if (downloadBtn) downloadBtn.disabled = !isGenerated;
// }

// function escapeHtml(text) {
//     const div = document.createElement('div');
//     div.textContent = text;
//     return div.innerHTML;
// }

// // Toast Notification System
// function showToast(title, description, type = 'success') {
//     // Remove existing toasts
//     const existingToasts = document.querySelectorAll('.toast');
//     existingToasts.forEach(toast => toast.remove());
    
//     const toast = document.createElement('div');
//     toast.className = `toast ${type}`;
    
//     toast.innerHTML = `
//         <div class="toast-content">
//             <div>
//                 <div class="toast-title">${escapeHtml(title)}</div>
//                 <div class="toast-description">${escapeHtml(description)}</div>
//             </div>
//         </div>
//     `;
    
//     document.body.appendChild(toast);
    
//     // Show toast
//     setTimeout(() => {
//         toast.classList.add('show');
//     }, 100);
    
//     // Hide and remove toast
//     setTimeout(() => {
//         toast.classList.remove('show');
//         setTimeout(() => {
//             if (toast.parentNode) {
//                 toast.remove();
//             }
//         }, 300);
//     }, 4000);
// }

// // Initialize page on load
// if (document.readyState === 'loading') {
//     document.addEventListener('DOMContentLoaded', initializeApp);
// } else {
//     initializeApp();
// }


// /* =========================================
//    Main JavaScript File - Portfolio Website
//    ========================================= */

// // document.addEventListener("DOMContentLoaded", function() {
// //     initializeTheme();
// //     initializeNavigation();
// //     initializeTypingEffect();
// //     initializeScrollReveal();
// //     initializeBackToTop();
// //     initializeFormValidation();
// //     initializeProjectFilters();
// //     initializeIntersectionAnimations();
// //     initializeSkillAnimations();
// //     initializeContactForm();
// //     trackPageViews();
// // });

// /* ==========================
//    Theme Management
//    ========================== */
// // function initializeTheme() {
// //     const themeToggle = document.getElementById('themeToggle');
// //     const themeIcon = document.getElementById('themeIcon');
    
// //     if (!themeToggle) return;
    
// //     // Load saved theme
// //     const savedTheme = localStorage.getItem('theme') || 'light';
// //     applyTheme(savedTheme);
    
// //     // Toggle on click
// //     themeToggle.addEventListener('click', function() {
// //         const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
// //         const newTheme = currentTheme === 'light' ? 'dark' : 'light';
// //         applyTheme(newTheme);
// //         trackEvent('theme_toggle', 'UI', newTheme);
// //     });
// // }

// // function applyTheme(theme) {
// //     document.documentElement.setAttribute('data-theme', theme);
// //     localStorage.setItem('theme', theme);
    
// //     const themeIcon = document.getElementById('themeIcon');
// //     if (themeIcon) {
// //         themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
// //     }
// // }

// // /* ==========================
// //    Navigation Management
// //    ========================== */
// // function initializeNavigation() {
// //     const mobileMenuBtn = document.getElementById('mobileMenuBtn');
// //     const navLinks = document.getElementById('navLinks');
    
// //     if (mobileMenuBtn && navLinks) {
// //         mobileMenuBtn.addEventListener('click', function() {
// //             navLinks.classList.toggle('active');
// //             const icon = mobileMenuBtn.querySelector('i');
// //             if (icon) {
// //                 icon.className = navLinks.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
// //             }
// //         });
        
// //         // Close menu when clicking a link
// //         navLinks.addEventListener('click', function(e) {
// //             if (e.target.tagName === 'A') {
// //                 navLinks.classList.remove('active');
// //                 const icon = mobileMenuBtn.querySelector('i');
// //                 if (icon) {
// //                     icon.className = 'fas fa-bars';
// //                 }
// //             }
// //         });
// //     }
    
// //     updateActiveNavLink();
// // }

// // /* ==========================
// //    Typing Effect
// //    ========================== */
// // function initializeTypingEffect() {
// //     const typedElement = document.querySelector('.typed');
// //     if (typedElement && typeof Typed !== 'undefined') {
// //         new Typed('.typed', {
// //             strings: ['Frontend Developer', 'WordPress Expert', 'Freelancer'],
// //             typeSpeed: 100,
// //             backSpeed: 50,
// //             loop: true
// //         });
// //     }
// // }

// // /* ==========================
// //    Scroll Reveal Animations
// //    ========================== */
// // function initializeScrollReveal() {
// //     if (typeof ScrollReveal !== 'undefined') {
// //         ScrollReveal().reveal('.reveal', {
// //             delay: 200,
// //             distance: '50px',
// //             origin: 'bottom',
// //             interval: 100,
// //             reset: false
// //         });
// //     }
// // }

// // /* ==========================
// //    Back to Top Button
// //    ========================== */
// // function initializeBackToTop() {
// //     const backToTop = document.getElementById('backToTop');
// //     if (!backToTop) return;
    
// //     window.addEventListener('scroll', function() {
// //         if (window.scrollY > 300) {
// //             backToTop.classList.add('show');
// //         } else {
// //             backToTop.classList.remove('show');
// //         }
// //     });
    
// //     backToTop.addEventListener('click', function() {
// //         window.scrollTo({ top: 0, behavior: 'smooth' });
// //         trackEvent('back_to_top', 'Navigation');
// //     });
// // }

// // /* ==========================
// //    Form Validation
// //    ========================== */
// // function initializeFormValidation() {
// //     const form = document.getElementById('contactForm');
// //     if (!form) return;
    
// //     form.addEventListener('submit', function(e) {
// //         e.preventDefault();
// //         let isValid = true;
        
// //         form.querySelectorAll('input, textarea').forEach(input => {
// //             if (!input.value.trim()) {
// //                 input.classList.add('error');
// //                 isValid = false;
// //             } else {
// //                 input.classList.remove('error');
// //             }
// //         });
        
// //         if (isValid) {
// //             form.submit();
// //         }
// //     });
// // }

// // /* ==========================
// //    Project Filters
// //    ========================== */
// // function initializeProjectFilters() {
// //     const filterButtons = document.querySelectorAll('.filter-btn');
// //     const projects = document.querySelectorAll('.project-card');
    
// //     filterButtons.forEach(btn => {
// //         btn.addEventListener('click', function() {
// //             const category = this.dataset.filter;
            
// //             projects.forEach(project => {
// //                 if (category === 'all' || project.classList.contains(category)) {
// //                     project.style.display = 'block';
// //                 } else {
// //                     project.style.display = 'none';
// //                 }
// //             });
            
// //             filterButtons.forEach(b => b.classList.remove('active'));
// //             this.classList.add('active');
// //             trackEvent('filter_projects', 'Portfolio', category);
// //         });
// //     });
// // }

// // /* ==========================
// //    Intersection Animations
// //    ========================== */
// // function initializeIntersectionAnimations() {
// //     const elements = document.querySelectorAll('.animate-on-scroll');
// //     if (!elements.length) return;
    
// //     const observer = new IntersectionObserver(entries => {
// //         entries.forEach(entry => {
// //             if (entry.isIntersecting) {
// //                 entry.target.classList.add('animated');
// //             }
// //         });
// //     }, { threshold: 0.2 });
    
// //     elements.forEach(el => observer.observe(el));
// // }

// // /* ==========================
// //    Skill Progress Animations
// //    ========================== */
// // function initializeSkillAnimations() {
// //     const skills = document.querySelectorAll('.skill-progress');
// //     if (!skills.length) return;
    
// //     const observer = new IntersectionObserver(entries => {
// //         entries.forEach(entry => {
// //             if (entry.isIntersecting) {
// //                 const bar = entry.target.querySelector('.progress-bar');
// //                 if (bar && !bar.style.width) {
// //                     bar.style.width = bar.dataset.progress + '%';
// //                 }
// //             }
// //         });
// //     }, { threshold: 0.5 });
    
// //     skills.forEach(skill => observer.observe(skill));
// // }

// // /* ==========================
// //    Contact Form (AJAX Example)
// //    ========================== */
// // function initializeContactForm() {
// //     const form = document.getElementById('contactForm');
// //     if (!form) return;
    
// //     form.addEventListener('submit', function(e) {
// //         e.preventDefault();
        
// //         const formData = new FormData(form);
        
// //         fetch(form.action, {
// //             method: 'POST',
// //             body: formData
// //         })
// //         .then(response => {
// //             if (response.ok) {
// //                 alert('Message sent successfully!');
// //                 form.reset();
// //                 trackEvent('contact_form_submit', 'Form');
// //             } else {
// //                 alert('Something went wrong. Please try again.');
// //             }
// //         })
// //         .catch(() => {
// //             alert('Something went wrong. Please try again.');
// //         });
// //     });
// // }

// // /* ==========================
// //    Analytics & Tracking
// //    ========================== */
// // function trackPageViews() {
// //     console.log('Page view tracked');
// // }

// // function trackEvent(action, category, label) {
// //     console.log(`Event tracked: ${action} - ${category} - ${label || ''}`);
// // }

// // /* ==========================
// //    Active Navigation Links
// //    ========================== */
// // function updateActiveNavLink() {
// //     const sections = document.querySelectorAll('section[id]');
// //     const navLinks = document.querySelectorAll('#navLinks a');
    
// //     window.addEventListener('scroll', function() {
// //         let current = '';
        
// //         sections.forEach(section => {
// //             const sectionTop = section.offsetTop - 100;
// //             if (scrollY >= sectionTop) {
// //                 current = section.getAttribute('id');
// //             }
// //         });
        
// //         navLinks.forEach(link => {
// //             link.classList.remove('active');
// //             if (link.getAttribute('href') === '#' + current) {
// //                 link.classList.add('active');
// //             }
// //         });
// //     });
// // }


// // document.addEventListener('DOMContentLoaded', function() {
// //     initializeTheme();
// //     initializeNavigation();
// //     initializeForms();
// //     initializeResumeBuilder();
// //     initializeAnimations();
// //     initializeChatBot();
// // });

// // // ----------------------
// // // Theme Management
// // // ----------------------
// // function initializeTheme() {
// //     const themeToggle = document.getElementById('themeToggle');
// //     if (!themeToggle) return;
    
// //     const savedTheme = localStorage.getItem('theme') || 'light';
// //     applyTheme(savedTheme);

// //     themeToggle.addEventListener('click', function() {
// //         const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
// //         const newTheme = currentTheme === 'light' ? 'dark' : 'light';
// //         applyTheme(newTheme);
// //     });
// // }

// // function applyTheme(theme) {
// //     document.documentElement.setAttribute('data-theme', theme);
// //     localStorage.setItem('theme', theme);

// //     const themeIcon = document.getElementById('themeIcon');
// //     if (themeIcon) {
// //         themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
// //     }
// // }

// // // ----------------------
// // // Navigation Management
// // // ----------------------
// // function initializeNavigation() {
// //     const mobileMenuBtn = document.getElementById('mobileMenuBtn');
// //     const navLinks = document.getElementById('navLinks');

// //     if (mobileMenuBtn && navLinks) {
// //         mobileMenuBtn.addEventListener('click', function() {
// //             navLinks.classList.toggle('active');
// //             const icon = mobileMenuBtn.querySelector('i');
// //             if (icon) {
// //                 icon.className = navLinks.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
// //             }
// //         });

// //         navLinks.addEventListener('click', function(e) {
// //             if (e.target.tagName === 'A') {
// //                 navLinks.classList.remove('active');
// //                 const icon = mobileMenuBtn.querySelector('i');
// //                 if (icon) {
// //                     icon.className = 'fas fa-bars';
// //                 }
// //             }
// //         });
// //     }
// // }

// // // ----------------------
// // // Resume & Cover Letter Generator
// // // ----------------------
// // function initializeResumeBuilder() {
// //     const resumeForm = document.getElementById('resumeForm');
// //     const coverLetterForm = document.getElementById('coverLetterForm');
    
// //     if (resumeForm) {
// //         resumeForm.addEventListener('submit', function(e) {
// //             e.preventDefault();
// //             generateResume();
// //         });
// //     }
    
// //     if (coverLetterForm) {
// //         coverLetterForm.addEventListener('submit', function(e) {
// //             e.preventDefault();
// //             generateCoverLetter();
// //         });
// //     }
// // }

// // function generateResume() {
// //     const name = document.getElementById('name')?.value || '';
// //     const email = document.getElementById('email')?.value || '';
// //     const phone = document.getElementById('phone')?.value || '';
// //     const education = document.getElementById('education')?.value || '';
// //     const experience = document.getElementById('experience')?.value || '';
// //     const skills = document.getElementById('skills')?.value || '';

// //     const resumeOutput = document.getElementById('resumeOutput');
// //     if (resumeOutput) {
// //         resumeOutput.innerHTML = `
// //             <h2>${name}</h2>
// //             <p><strong>Email:</strong> ${email}</p>
// //             <p><strong>Phone:</strong> ${phone}</p>
// //             <h3>Education</h3>
// //             <p>${education}</p>
// //             <h3>Experience</h3>
// //             <p>${experience}</p>
// //             <h3>Skills</h3>
// //             <p>${skills}</p>
// //         `;
// //     }
// // }

// // function generateCoverLetter() {
// //     const applicantName = document.getElementById('applicantName')?.value || '';
// //     const companyName = document.getElementById('companyName')?.value || '';
// //     const jobTitle = document.getElementById('jobTitle')?.value || '';
// //     const skills = document.getElementById('coverSkills')?.value || '';

// //     const coverLetterOutput = document.getElementById('coverLetterOutput');
// //     if (coverLetterOutput) {
// //         coverLetterOutput.innerHTML = `
// //             <h2>Cover Letter</h2>
// //             <p>Dear Hiring Manager at ${companyName},</p>
// //             <p>I am excited to apply for the ${jobTitle} position. My background and skills, including ${skills}, make me a strong candidate for this role.</p>
// //             <p>I look forward to the opportunity to contribute my expertise and grow with your team.</p>
// //             <p>Sincerely,</p>
// //             <p>${applicantName}</p>
// //         `;
// //     }
// // }

// // // ----------------------
// // // Form Handling (General)
// // // ----------------------
// // function initializeForms() {
// //     const forms = document.querySelectorAll('form');
// //     forms.forEach(form => {
// //         form.addEventListener('submit', function(e) {
// //             if (!form.checkValidity()) {
// //                 e.preventDefault();
// //                 e.stopPropagation();
// //                 alert("Please fill out all required fields.");
// //             }
// //             form.classList.add('was-validated');
// //         });
// //     });
// // }

// // // ----------------------
// // // Animations
// // // ----------------------
// // function initializeAnimations() {
// //     const fadeInElements = document.querySelectorAll('.fade-in');
// //     const observer = new IntersectionObserver(entries => {
// //         entries.forEach(entry => {
// //             if (entry.isIntersecting) {
// //                 entry.target.classList.add('visible');
// //             }
// //         });
// //     });
// //     fadeInElements.forEach(el => observer.observe(el));
// // }

// // // ----------------------
// // // Chatbot (Dummy Example)
// // // ----------------------
// // function initializeChatBot() {
// //     const chatInput = document.getElementById('chatInput');
// //     const chatSend = document.getElementById('chatSend');
// //     const chatWindow = document.getElementById('chatWindow');

// //     if (chatInput && chatSend && chatWindow) {
// //         chatSend.addEventListener('click', function() {
// //             const msg = chatInput.value.trim();
// //             if (msg) {
// //                 chatWindow.innerHTML += `<p><strong>You:</strong> ${msg}</p>`;
// //                 chatWindow.innerHTML += `<p><strong>Bot:</strong> I received your message: "${msg}"</p>`;
// //                 chatInput.value = '';
// //             }
// //         });
// //     }
// // }
