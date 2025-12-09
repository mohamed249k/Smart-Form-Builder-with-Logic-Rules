// Smart Form Builder with Logic Rules - Core Application
// Global namespace for developer API
window.SFB = {
    version: '1.0.0',
    forms: {},
    currentForm: null,
    
    // Public API methods
    load: function(schema) {
        return FormBuilder.loadForm(schema);
    },
    
    save: function() {
        return FormBuilder.saveCurrentForm();
    },
    
    exportHTML: function() {
        return ExportManager.exportAsHTML();
    },
    
    runPreview: function() {
        return PreviewManager.runPreview();
    }
};

// Data Models
class Field {
    constructor(type, label = 'New Field') {
        this.id = 'field_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        this.type = type;
        this.label = label;
        this.key = this.id;
        this.placeholder = '';
        this.required = false;
        this.validation = {};
        this.properties = {};
        this.logicRules = [];
        this.pageId = 'page_1';
        this.position = 0;
    }
}

class Rule {
    constructor() {
        this.id = 'rule_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        this.name = 'New Rule';
        this.conditions = [];
        this.combinator = 'AND';
        this.actions = [];
        this.priority = 0;
        this.enabled = true;
    }
}

class FormSchema {
    constructor(title = 'New Form') {
        this.id = 'form_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        this.title = title;
        this.pages = [{
            id: 'page_1',
            title: 'Page 1',
            fields: []
        }];
        this.rules = [];
        this.settings = {
            theme: 'light',
            submitText: 'Submit',
            successMessage: 'Thank you for your submission!'
        };
        this.createdAt = new Date().toISOString();
        this.updatedAt = new Date().toISOString();
    }
}

// Main Application
class FormBuilder {
    static init() {
        this.currentForm = null;
        this.selectedField = null;
        this.selectedPage = 'page_1';
        this.isDarkTheme = false;
        this.history = [];
        this.historyIndex = -1;
        
        this.loadFromStorage();
        this.setupEventListeners();
        this.renderFieldLibrary();
        this.renderTemplates();
        this.updateUI();
        
        // Seed demo data if first run
        if (!localStorage.getItem('sfb_first_run')) {
            this.seedDemoData();
            localStorage.setItem('sfb_first_run', 'true');
        }
    }
    
    static loadFromStorage() {
        const savedForm = localStorage.getItem('sfb_current_form');
        if (savedForm) {
            try {
                const schema = JSON.parse(savedForm);
                this.loadForm(schema);
                this.showToast('Form loaded from local storage', 'success');
            } catch (e) {
                console.error('Failed to load form from storage:', e);
                this.createNewForm();
            }
        } else {
            this.createNewForm();
        }
    }
    
    static createNewForm() {
        this.currentForm = new FormSchema('My Form');
        this.saveToStorage();
        this.renderForm();
    }
    
    static loadForm(schema) {
        this.currentForm = schema;
        this.selectedField = null;
        this.selectedPage = schema.pages[0]?.id || 'page_1';
        this.saveToStorage();
        this.renderForm();
        this.showToast('Form loaded successfully', 'success');
        return true;
    }
    
    static saveCurrentForm() {
        this.currentForm.updatedAt = new Date().toISOString();
        this.saveToStorage();
        this.showToast('Form saved successfully', 'success');
        return this.currentForm;
    }
    
    static saveToStorage() {
        if (this.currentForm) {
            localStorage.setItem('sfb_current_form', JSON.stringify(this.currentForm));
        }
    }
    
    // Field Library Management
    static fieldTypes = [
        { type: 'text', label: 'Text Input', icon: 'fas fa-font', category: 'basic' },
        { type: 'textarea', label: 'Text Area', icon: 'fas fa-align-left', category: 'basic' },
        { type: 'number', label: 'Number', icon: 'fas fa-hashtag', category: 'basic' },
        { type: 'email', label: 'Email', icon: 'fas fa-envelope', category: 'basic' },
        { type: 'phone', label: 'Phone', icon: 'fas fa-phone', category: 'basic' },
        { type: 'date', label: 'Date', icon: 'fas fa-calendar', category: 'basic' },
        { type: 'select', label: 'Dropdown', icon: 'fas fa-caret-down', category: 'basic' },
        { type: 'radio', label: 'Radio Group', icon: 'fas fa-dot-circle', category: 'basic' },
        { type: 'checkbox', label: 'Checkbox', icon: 'fas fa-check-square', category: 'basic' },
        { type: 'file', label: 'File Upload', icon: 'fas fa-upload', category: 'advanced' },
        { type: 'rating', label: 'Rating', icon: 'fas fa-star', category: 'advanced' },
        { type: 'calculated', label: 'Calculated Field', icon: 'fas fa-calculator', category: 'advanced' },
        { type: 'section', label: 'Section', icon: 'fas fa-square', category: 'layout' },
        { type: 'html', label: 'HTML Block', icon: 'fas fa-code', category: 'layout' }
    ];
    
    static templates = [
        { id: 'contact', name: 'Contact Form', description: 'Basic contact information form', fields: 5 },
        { id: 'registration', name: 'Registration', description: 'User registration form', fields: 8 },
        { id: 'quiz', name: 'Quiz', description: 'Multiple choice quiz with scoring', fields: 6 },
        { id: 'order', name: 'Order Form', description: 'Product order with calculations', fields: 7 },
        { id: 'survey', name: 'Survey', description: 'Customer satisfaction survey', fields: 10 },
        { id: 'event', name: 'Event Signup', description: 'Event registration with details', fields: 6 }
    ];
    
    static renderFieldLibrary() {
        const fieldList = document.getElementById('fieldList');
        fieldList.innerHTML = '';
        
        this.fieldTypes.forEach(fieldType => {
            const fieldEl = document.createElement('div');
            fieldEl.className = 'field-item';
            fieldEl.draggable = true;
            fieldEl.dataset.type = fieldType.type;
            fieldEl.innerHTML = `
                <i class="${fieldType.icon}"></i>
                <span>${fieldType.label}</span>
            `;
            
            fieldEl.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', fieldType.type);
                e.dataTransfer.effectAllowed = 'copy';
            });
            
            fieldList.appendChild(fieldEl);
        });
    }
    
    static renderTemplates() {
        const templatesList = document.getElementById('templatesList');
        templatesList.innerHTML = '';
        
        this.templates.forEach(template => {
            const templateEl = document.createElement('div');
            templateEl.className = 'template-item';
            templateEl.dataset.template = template.id;
            templateEl.innerHTML = `
                <h5>${template.name}</h5>
                <p>${template.description} (${template.fields} fields)</p>
            `;
            
            templateEl.addEventListener('click', () => {
                this.loadTemplate(template.id);
            });
            
            templatesList.appendChild(templateEl);
        });
    }
    
    static loadTemplate(templateId) {
        // Create a sample form based on template
        this.createNewForm();
        
        switch(templateId) {
            case 'contact':
                this.addFieldToPage('text', 'Name', 'page_1');
                this.addFieldToPage('email', 'Email', 'page_1');
                this.addFieldToPage('phone', 'Phone', 'page_1');
                this.addFieldToPage('select', 'Subject', 'page_1');
                this.addFieldToPage('textarea', 'Message', 'page_1');
                break;
            case 'registration':
                this.addFieldToPage('text', 'Full Name', 'page_1');
                this.addFieldToPage('email', 'Email Address', 'page_1');
                this.addFieldToPage('text', 'Username', 'page_1');
                this.addFieldToPage('text', 'Password', 'page_1');
                this.addFieldToPage('date', 'Date of Birth', 'page_1');
                this.addFieldToPage('select', 'Country', 'page_1');
                this.addFieldToPage('checkbox', 'Terms and Conditions', 'page_1');
                break;
            case 'quiz':
                this.addFieldToPage('text', 'Student Name', 'page_1');
                this.addFieldToPage('radio', 'Question 1: What is 2+2?', 'page_1');
                this.addFieldToPage('radio', 'Question 2: Capital of France?', 'page_1');
                this.addFieldToPage('checkbox', 'Question 3: Select prime numbers', 'page_1');
                this.addFieldToPage('textarea', 'Question 4: Essay question', 'page_1');
                this.addFieldToPage('calculated', 'Score', 'page_1');
                break;
        }
        
        this.renderForm();
        this.showToast(`Template "${this.templates.find(t => t.id === templateId).name}" loaded`, 'success');
    }
    
    // Form Rendering
    static renderForm() {
        if (!this.currentForm) return;
        
        // Update form title
        document.getElementById('formTitle').value = this.currentForm.title;
        
        // Render page tabs
        this.renderPageTabs();
        
        // Render current page fields
        this.renderCurrentPage();
        
        // Render rules
        this.renderRules();
        
        // Update stats
        this.updateStats();
        
        // Update inspector
        this.updateInspector();
    }
    
    static renderPageTabs() {
        const pagesTabs = document.getElementById('pagesTabs');
        pagesTabs.innerHTML = '';
        
        this.currentForm.pages.forEach((page, index) => {
            const tab = document.createElement('div');
            tab.className = `page-tab ${page.id === this.selectedPage ? 'active' : ''}`;
            tab.dataset.pageId = page.id;
            tab.innerHTML = `
                <span class="page-number">${index + 1}</span>
                ${page.title || `Page ${index + 1}`}
            `;
            
            tab.addEventListener('click', () => {
                this.selectedPage = page.id;
                this.renderForm();
            });
            
            pagesTabs.appendChild(tab);
        });
    }
    
    static renderCurrentPage() {
        const pageContent = document.getElementById('pageContent');
        const formCanvas = document.getElementById('formCanvas');
        
        if (this.currentForm.pages.length === 0) return;
        
        const currentPage = this.currentForm.pages.find(p => p.id === this.selectedPage);
        if (!currentPage) return;
        
        formCanvas.innerHTML = '';
        
        if (currentPage.fields.length === 0) {
            formCanvas.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-hand-pointer"></i>
                    <h3>Drag fields here to start building</h3>
                    <p>Or select a template from the left sidebar</p>
                </div>
            `;
        } else {
            // Sort fields by position
            currentPage.fields.sort((a, b) => a.position - b.position);
            
            currentPage.fields.forEach(field => {
                const fieldEl = this.createFieldElement(field);
                formCanvas.appendChild(fieldEl);
            });
        }
        
        // Setup drag and drop
        this.setupDragAndDrop(formCanvas);
    }
    
    static createFieldElement(field) {
        const fieldEl = document.createElement('div');
        fieldEl.className = `form-field ${field.id === this.selectedField?.id ? 'selected' : ''}`;
        fieldEl.dataset.fieldId = field.id;
        
        let previewHTML = '';
        
        switch(field.type) {
            case 'text':
                previewHTML = `<input type="text" placeholder="${field.placeholder || 'Enter text...'}">`;
                break;
            case 'textarea':
                previewHTML = `<textarea placeholder="${field.placeholder || 'Enter text...'}"></textarea>`;
                break;
            case 'number':
                previewHTML = `<input type="number" placeholder="${field.placeholder || 'Enter number...'}">`;
                break;
            case 'email':
                previewHTML = `<input type="email" placeholder="${field.placeholder || 'email@example.com'}">`;
                break;
            case 'phone':
                previewHTML = `<input type="tel" placeholder="${field.placeholder || '(123) 456-7890'}">`;
                break;
            case 'date':
                previewHTML = `<input type="date">`;
                break;
            case 'select':
                previewHTML = `<select><option value="">${field.placeholder || 'Select an option'}</option></select>`;
                break;
            case 'radio':
                previewHTML = `
                    <div class="radio-group">
                        <div class="radio-option">
                            <input type="radio" name="${field.id}">
                            <label>Option 1</label>
                        </div>
                        <div class="radio-option">
                            <input type="radio" name="${field.id}">
                            <label>Option 2</label>
                        </div>
                    </div>
                `;
                break;
            case 'checkbox':
                previewHTML = `
                    <div class="checkbox-group">
                        <div class="checkbox-option">
                            <input type="checkbox">
                            <label>${field.label}</label>
                        </div>
                    </div>
                `;
                break;
            case 'calculated':
                previewHTML = `<input type="text" readonly placeholder="Calculated value">`;
                break;
            default:
                previewHTML = `<input type="text" placeholder="Field preview">`;
        }
        
        fieldEl.innerHTML = `
            <div class="field-drag-handle">
                <i class="fas fa-grip-vertical"></i>
            </div>
            <div class="field-header">
                <div class="field-label">
                    ${field.label}
                    ${field.required ? '<span class="required">*</span>' : ''}
                </div>
                <div class="field-actions">
                    <button class="field-action-btn" data-action="edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="field-action-btn" data-action="duplicate">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="field-action-btn" data-action="delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="field-preview">
                ${previewHTML}
            </div>
        `;
        
        // Add event listeners
        fieldEl.addEventListener('click', (e) => {
            if (!e.target.closest('.field-actions')) {
                this.selectField(field);
            }
        });
        
        const editBtn = fieldEl.querySelector('[data-action="edit"]');
        const duplicateBtn = fieldEl.querySelector('[data-action="duplicate"]');
        const deleteBtn = fieldEl.querySelector('[data-action="delete"]');
        
        editBtn.addEventListener('click', () => this.selectField(field));
        duplicateBtn.addEventListener('click', () => this.duplicateField(field.id));
        deleteBtn.addEventListener('click', () => this.deleteField(field.id));
        
        // Make field draggable
        fieldEl.draggable = true;
        const dragHandle = fieldEl.querySelector('.field-drag-handle');
        
        fieldEl.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', field.id);
            e.dataTransfer.effectAllowed = 'move';
            fieldEl.classList.add('dragging');
        });
        
        fieldEl.addEventListener('dragend', () => {
            fieldEl.classList.remove('dragging');
        });
        
        dragHandle.addEventListener('mousedown', () => {
            fieldEl.draggable = true;
        });
        
        return fieldEl;
    }
    
    static renderRules() {
        const rulesContainer = document.getElementById('rulesContainer');
        rulesContainer.innerHTML = '';
        
        if (this.currentForm.rules.length === 0) {
            rulesContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-sitemap"></i>
                    <h3>No logic rules defined</h3>
                    <p>Click "Add Rule" to create your first conditional logic rule</p>
                </div>
            `;
            return;
        }
        
        this.currentForm.rules.forEach(rule => {
            const ruleEl = this.createRuleElement(rule);
            rulesContainer.appendChild(ruleEl);
        });
    }
    
    static createRuleElement(rule) {
        const ruleEl = document.createElement('div');
        ruleEl.className = 'rule-card';
        ruleEl.dataset.ruleId = rule.id;
        
        // Create a simple representation of the rule
        let conditionText = 'When ';
        if (rule.conditions.length > 0) {
            const firstCondition = rule.conditions[0];
            conditionText += `"${firstCondition.fieldKey}" ${firstCondition.operator} "${firstCondition.value}"`;
        }
        
        if (rule.conditions.length > 1) {
            conditionText += ` ${rule.combinator.toLowerCase()} ${rule.conditions.length - 1} more condition${rule.conditions.length > 2 ? 's' : ''}`;
        }
        
        let actionText = 'Then ';
        if (rule.actions.length > 0) {
            const firstAction = rule.actions[0];
            actionText += `${firstAction.type} "${firstAction.targetFieldKey}"`;
        }
        
        ruleEl.innerHTML = `
            <div class="rule-header">
                <div class="rule-title">
                    <i class="fas fa-project-diagram"></i>
                    <span>${rule.name}</span>
                    <span class="rule-status ${rule.enabled ? 'enabled' : 'disabled'}">
                        ${rule.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                </div>
                <div class="rule-actions">
                    <button class="field-action-btn" data-action="toggle">
                        <i class="fas fa-power-off"></i>
                    </button>
                    <button class="field-action-btn" data-action="edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="field-action-btn" data-action="delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="rule-body">
                <div class="rule-description">
                    <span class="rule-when">WHEN</span>
                    <span>${conditionText}</span>
                    <span class="rule-then">THEN</span>
                    <span>${actionText}</span>
                </div>
            </div>
        `;
        
        // Add event listeners
        const toggleBtn = ruleEl.querySelector('[data-action="toggle"]');
        const editBtn = ruleEl.querySelector('[data-action="edit"]');
        const deleteBtn = ruleEl.querySelector('[data-action="delete"]');
        
        toggleBtn.addEventListener('click', () => this.toggleRule(rule.id));
        editBtn.addEventListener('click', () => this.editRule(rule.id));
        deleteBtn.addEventListener('click', () => this.deleteRule(rule.id));
        
        return ruleEl;
    }
    
    // Field Operations
    static addFieldToPage(type, label = 'New Field', pageId) {
        const field = new Field(type, label);
        field.pageId = pageId;
        
        // Set default properties based on field type
        switch(type) {
            case 'select':
                field.properties.options = ['Option 1', 'Option 2', 'Option 3'];
                break;
            case 'radio':
                field.properties.options = ['Option 1', 'Option 2', 'Option 3'];
                break;
            case 'checkbox':
                field.properties.checked = false;
                break;
            case 'rating':
                field.properties.max = 5;
                break;
            case 'calculated':
                field.properties.formula = '';
                break;
        }
        
        const page = this.currentForm.pages.find(p => p.id === pageId);
        if (page) {
            field.position = page.fields.length;
            page.fields.push(field);
            this.saveCurrentForm();
            this.renderForm();
            
            // Select the new field
            setTimeout(() => this.selectField(field), 100);
        }
        
        return field;
    }
    
    static deleteField(fieldId) {
        if (!confirm('Are you sure you want to delete this field?')) return;
        
        for (const page of this.currentForm.pages) {
            const index = page.fields.findIndex(f => f.id === fieldId);
            if (index !== -1) {
                page.fields.splice(index, 1);
                
                // Remove any rules that reference this field
                this.currentForm.rules = this.currentForm.rules.filter(rule => {
                    return !rule.conditions.some(cond => cond.fieldKey === fieldId) &&
                           !rule.actions.some(action => action.targetFieldKey === fieldId);
                });
                
                if (this.selectedField?.id === fieldId) {
                    this.selectedField = null;
                }
                
                this.saveCurrentForm();
                this.renderForm();
                this.showToast('Field deleted', 'success');
                return;
            }
        }
    }
    
    static duplicateField(fieldId) {
        const originalField = this.findFieldById(fieldId);
        if (!originalField) return;
        
        const fieldCopy = JSON.parse(JSON.stringify(originalField));
        fieldCopy.id = 'field_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        fieldCopy.key = fieldCopy.id;
        fieldCopy.label = fieldCopy.label + ' (Copy)';
        
        const page = this.currentForm.pages.find(p => p.id === fieldCopy.pageId);
        if (page) {
            fieldCopy.position = page.fields.length;
            page.fields.push(fieldCopy);
            this.saveCurrentForm();
            this.renderForm();
            
            // Select the duplicated field
            setTimeout(() => this.selectField(fieldCopy), 100);
        }
    }
    
    static selectField(field) {
        this.selectedField = field;
        this.renderForm();
        this.updateInspector();
        
        // Enable delete/duplicate buttons
        document.getElementById('deleteFieldBtn').disabled = false;
        document.getElementById('duplicateFieldBtn').disabled = false;
        
        // Update selection info
        document.getElementById('selectionInfo').textContent = `${field.type} field selected`;
    }
    
    static findFieldById(fieldId) {
        for (const page of this.currentForm.pages) {
            const field = page.fields.find(f => f.id === fieldId);
            if (field) return field;
        }
        return null;
    }
    
    // Rule Operations
    static addRule() {
        const rule = new Rule();
        rule.name = `Rule ${this.currentForm.rules.length + 1}`;
        this.currentForm.rules.push(rule);
        this.saveCurrentForm();
        this.renderForm();
        this.showToast('New rule added', 'success');
    }
    
    static toggleRule(ruleId) {
        const rule = this.currentForm.rules.find(r => r.id === ruleId);
        if (rule) {
            rule.enabled = !rule.enabled;
            this.saveCurrentForm();
            this.renderForm();
            this.showToast(`Rule ${rule.enabled ? 'enabled' : 'disabled'}`, 'info');
        }
    }
    
    static deleteRule(ruleId) {
        if (!confirm('Are you sure you want to delete this rule?')) return;
        
        const index = this.currentForm.rules.findIndex(r => r.id === ruleId);
        if (index !== -1) {
            this.currentForm.rules.splice(index, 1);
            this.saveCurrentForm();
            this.renderForm();
            this.showToast('Rule deleted', 'success');
        }
    }
    
    static editRule(ruleId) {
        // For now, just select the rule and show a message
        const rule = this.currentForm.rules.find(r => r.id === ruleId);
        if (rule) {
            this.showToast(`Editing rule: ${rule.name}`, 'info');
            // In a full implementation, this would open a rule editor modal
        }
    }
    
    // Drag and Drop
    static setupDragAndDrop(container) {
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            container.classList.add('drag-over');
        });
        
        container.addEventListener('dragleave', () => {
            container.classList.remove('drag-over');
        });
        
        container.addEventListener('drop', (e) => {
            e.preventDefault();
            container.classList.remove('drag-over');
            
            const data = e.dataTransfer.getData('text/plain');
            
            if (data.startsWith('field_')) {
                // Reordering existing field
                this.handleFieldReorder(data, e);
            } else {
                // Adding new field from library
                this.addFieldToPage(data, this.getFieldLabel(data), this.selectedPage);
            }
        });
    }
    
    static handleFieldReorder(fieldId, event) {
        const page = this.currentForm.pages.find(p => p.id === this.selectedPage);
        if (!page) return;
        
        const fieldIndex = page.fields.findIndex(f => f.id === fieldId);
        if (fieldIndex === -1) return;
        
        // Calculate new position based on drop location
        // This is a simplified implementation
        const field = page.fields[fieldIndex];
        page.fields.splice(fieldIndex, 1);
        
        // For now, just move to the end
        field.position = page.fields.length;
        page.fields.push(field);
        
        this.saveCurrentForm();
        this.renderForm();
    }
    
    static getFieldLabel(type) {
        const fieldType = this.fieldTypes.find(ft => ft.type === type);
        return fieldType ? fieldType.label : 'New Field';
    }
    
    // Inspector Management
    static updateInspector() {
        const inspectorContent = document.getElementById('inspectorContent');
        
        if (!this.selectedField) {
            inspectorContent.innerHTML = `
                <div class="empty-inspector">
                    <i class="fas fa-mouse-pointer"></i>
                    <p>Select a field to edit its properties</p>
                </div>
            `;
            return;
        }
        
        inspectorContent.innerHTML = this.createInspectorHTML();
        this.setupInspectorEvents();
    }
    
    static createInspectorHTML() {
        const field = this.selectedField;
        
        return `
            <div class="inspector-section">
                <h4><i class="fas fa-cog"></i> Basic Properties</h4>
                <div class="inspector-field">
                    <label>Field Label</label>
                    <input type="text" id="fieldLabel" value="${field.label}">
                </div>
                <div class="inspector-field">
                    <label>Placeholder Text</label>
                    <input type="text" id="fieldPlaceholder" value="${field.placeholder}">
                </div>
                <div class="inspector-field">
                    <label>
                        <input type="checkbox" id="fieldRequired" ${field.required ? 'checked' : ''}>
                        Required Field
                    </label>
                </div>
            </div>
            
            <div class="inspector-section">
                <h4><i class="fas fa-shield-alt"></i> Validation</h4>
                <div class="inspector-field">
                    <label>Minimum Length</label>
                    <input type="number" id="fieldMinLength" value="${field.validation.minLength || ''}">
                </div>
                <div class="inspector-field">
                    <label>Maximum Length</label>
                    <input type="number" id="fieldMaxLength" value="${field.validation.maxLength || ''}">
                </div>
            </div>
            
            <div class="inspector-section">
                <h4><i class="fas fa-magic"></i> Advanced</h4>
                <div class="inspector-field">
                    <label>Field Key (ID)</label>
                    <input type="text" id="fieldKey" value="${field.key}">
                </div>
                <div class="inspector-field">
                    <label>Custom CSS Class</label>
                    <input type="text" id="fieldClass" value="${field.properties.cssClass || ''}">
                </div>
            </div>
        `;
    }
    
    static setupInspectorEvents() {
        const field = this.selectedField;
        if (!field) return;
        
        // Label
        document.getElementById('fieldLabel').addEventListener('change', (e) => {
            field.label = e.target.value;
            this.saveCurrentForm();
            this.renderForm();
        });
        
        // Placeholder
        document.getElementById('fieldPlaceholder').addEventListener('change', (e) => {
            field.placeholder = e.target.value;
            this.saveCurrentForm();
            this.renderForm();
        });
        
        // Required
        document.getElementById('fieldRequired').addEventListener('change', (e) => {
            field.required = e.target.checked;
            this.saveCurrentForm();
            this.renderForm();
        });
        
        // Validation
        document.getElementById('fieldMinLength').addEventListener('change', (e) => {
            if (!field.validation) field.validation = {};
            field.validation.minLength = e.target.value ? parseInt(e.target.value) : undefined;
            this.saveCurrentForm();
        });
        
        document.getElementById('fieldMaxLength').addEventListener('change', (e) => {
            if (!field.validation) field.validation = {};
            field.validation.maxLength = e.target.value ? parseInt(e.target.value) : undefined;
            this.saveCurrentForm();
        });
        
        // Field Key
        document.getElementById('fieldKey').addEventListener('change', (e) => {
            field.key = e.target.value;
            this.saveCurrentForm();
        });
        
        // CSS Class
        document.getElementById('fieldClass').addEventListener('change', (e) => {
            if (!field.properties) field.properties = {};
            field.properties.cssClass = e.target.value;
            this.saveCurrentForm();
        });
    }
    
    // UI Updates
    static updateStats() {
        if (!this.currentForm) return;
        
        let totalFields = 0;
        this.currentForm.pages.forEach(page => {
            totalFields += page.fields.length;
        });
        
        document.getElementById('fieldCount').textContent = `${totalFields} fields`;
        document.getElementById('pageCount').textContent = `${this.currentForm.pages.length} pages`;
        document.getElementById('ruleCount').textContent = `${this.currentForm.rules.length} rules`;
    }
    
    // Event Listeners
    static setupEventListeners() {
        // Form title
        document.getElementById('formTitle').addEventListener('change', (e) => {
            if (this.currentForm) {
                this.currentForm.title = e.target.value;
                this.saveCurrentForm();
            }
        });
        
        // New Form button
        document.getElementById('newFormBtn').addEventListener('click', () => {
            if (confirm('Create a new form? Current form will be saved.')) {
                this.createNewForm();
            }
        });
        
        // Save button
        document.getElementById('saveFormBtn').addEventListener('click', () => {
            this.saveCurrentForm();
        });
        
        // Export buttons
        document.getElementById('exportJSON').addEventListener('click', (e) => {
            e.preventDefault();
            ExportManager.exportAsJSON();
        });
        
        document.getElementById('exportHTML').addEventListener('click', (e) => {
            e.preventDefault();
            ExportManager.exportAsHTML();
        });
        
        document.getElementById('copyEmbed').addEventListener('click', (e) => {
            e.preventDefault();
            ExportManager.copyEmbedCode();
        });
        
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Help button
        document.getElementById('helpBtn').addEventListener('click', () => {
            this.showHelpModal();
        });
        
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                this.switchTab(tab);
            });
        });
        
        // Add Page button
        document.getElementById('addPageBtn').addEventListener('click', () => {
            this.addPage();
        });
        
        // Run Preview button
        document.getElementById('runPreviewBtn').addEventListener('click', () => {
            PreviewManager.runPreview();
        });
        
        // Delete Field button
        document.getElementById('deleteFieldBtn').addEventListener('click', () => {
            if (this.selectedField) {
                this.deleteField(this.selectedField.id);
            }
        });
        
        // Duplicate Field button
        document.getElementById('duplicateFieldBtn').addEventListener('click', () => {
            if (this.selectedField) {
                this.duplicateField(this.selectedField.id);
            }
        });
        
        // Add Rule button
        document.getElementById('addRuleBtn').addEventListener('click', () => {
            this.addRule();
        });
        
        // Show Submissions button
        document.getElementById('showSubmissions').addEventListener('click', () => {
            this.showSubmissionsModal();
        });
        
        // Import button
        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });
        
        document.getElementById('importFile').addEventListener('change', (e) => {
            this.handleImport(e.target.files[0]);
        });
        
        // Publish button
        document.getElementById('publishBtn').addEventListener('click', () => {
            this.publishForm();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl+S to save
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.saveCurrentForm();
            }
            
            // Ctrl+Z to undo
            if (e.ctrlKey && e.key === 'z') {
                e.preventDefault();
                this.undo();
            }
            
            // Ctrl+Y to redo
            if (e.ctrlKey && e.key === 'y') {
                e.preventDefault();
                this.redo();
            }
            
            // Delete key to delete selected field
            if (e.key === 'Delete' && this.selectedField) {
                this.deleteField(this.selectedField.id);
            }
            
            // Ctrl+F to focus search
            if (e.ctrlKey && e.key === 'f') {
                e.preventDefault();
                document.getElementById('fieldSearch').focus();
            }
        });
        
        // Field search
        document.getElementById('fieldSearch').addEventListener('input', (e) => {
            this.filterFieldLibrary(e.target.value);
        });
        
        // Close modals when clicking X
        document.querySelectorAll('.modal-close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                closeBtn.closest('.modal').classList.remove('active');
            });
        });
        
        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }
    
    static switchTab(tabName) {
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        
        // Show corresponding tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === tabName + 'Tab');
        });
        
        if (tabName === 'preview') {
            PreviewManager.runPreview();
        }
    }
    
    static addPage() {
        const pageId = 'page_' + Date.now();
        this.currentForm.pages.push({
            id: pageId,
            title: `Page ${this.currentForm.pages.length + 1}`,
            fields: []
        });
        this.selectedPage = pageId;
        this.saveCurrentForm();
        this.renderForm();
        this.showToast('New page added', 'success');
    }
    
    static toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        document.body.classList.toggle('dark-theme', this.isDarkTheme);
        
        const icon = document.querySelector('#themeToggle i');
        icon.className = this.isDarkTheme ? 'fas fa-sun' : 'fas fa-moon';
        
        if (this.currentForm) {
            this.currentForm.settings.theme = this.isDarkTheme ? 'dark' : 'light';
            this.saveCurrentForm();
        }
    }
    
    static showHelpModal() {
        document.getElementById('helpModal').classList.add('active');
    }
    
    static showSubmissionsModal() {
        const modal = document.getElementById('submissionsModal');
        const submissionsList = document.getElementById('submissionsList');
        
        // Load submissions from localStorage
        const submissions = JSON.parse(localStorage.getItem('sfb_submissions') || '[]');
        
        if (submissions.length === 0) {
            submissionsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>No submissions yet</h3>
                    <p>Form submissions will appear here after you publish and test your form</p>
                </div>
            `;
        } else {
            submissionsList.innerHTML = '';
            submissions.forEach((submission, index) => {
                const submissionEl = document.createElement('div');
                submissionEl.className = 'submission-item';
                submissionEl.innerHTML = `
                    <div class="submission-header">
                        <strong>Submission #${index + 1}</strong>
                        <span class="submission-date">${new Date(submission.timestamp).toLocaleString()}</span>
                    </div>
                    <div class="submission-data">
                        ${Object.entries(submission.data).map(([key, value]) => 
                            `<div><strong>${key}:</strong> ${value}</div>`
                        ).join('')}
                    </div>
                `;
                submissionsList.appendChild(submissionEl);
            });
        }
        
        modal.classList.add('active');
    }
    
    static handleImport(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const schema = JSON.parse(e.target.result);
                this.loadForm(schema);
                this.showToast('Form imported successfully', 'success');
            } catch (error) {
                this.showToast('Error importing form: Invalid JSON', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    static publishForm() {
        // In a real implementation, this would prepare the form for production
        this.showToast('Form published successfully! Ready for embedding.', 'success');
    }
    
    static filterFieldLibrary(query) {
        const fieldItems = document.querySelectorAll('.field-item');
        fieldItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(query.toLowerCase()) ? 'block' : 'none';
        });
    }
    
    static undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.currentForm = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
            this.renderForm();
            this.showToast('Undo successful', 'info');
        }
    }
    
    static redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.currentForm = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
            this.renderForm();
            this.showToast('Redo successful', 'info');
        }
    }
    
    static saveToHistory() {
        // Limit history to 50 states
        if (this.history.length >= 50) {
            this.history.shift();
        }
        
        this.history.push(JSON.parse(JSON.stringify(this.currentForm)));
        this.historyIndex = this.history.length - 1;
    }
    
    // Seed Demo Data
    static seedDemoData() {
        // Create a sample contact form
        const sampleForm = new FormSchema('Sample Contact Form');
        
        // Add some fields
        const fields = [
            { type: 'text', label: 'Full Name', required: true },
            { type: 'email', label: 'Email Address', required: true },
            { type: 'select', label: 'Subject', properties: { options: ['General Inquiry', 'Support', 'Feedback'] } },
            { type: 'textarea', label: 'Message', placeholder: 'Enter your message here...' }
        ];
        
        fields.forEach((fieldDef, index) => {
            const field = new Field(fieldDef.type, fieldDef.label);
            field.required = fieldDef.required || false;
            field.placeholder = fieldDef.placeholder || '';
            field.properties = fieldDef.properties || {};
            field.position = index;
            sampleForm.pages[0].fields.push(field);
        });
        
        // Add a sample rule
        const rule = new Rule();
        rule.name = 'Show follow-up if feedback';
        rule.conditions = [{
            fieldKey: sampleForm.pages[0].fields[2].id,
            operator: 'equals',
            value: 'Feedback'
        }];
        rule.actions = [{
            type: 'show',
            targetFieldKey: 'follow_up_field',
            params: {}
        }];
        sampleForm.rules.push(rule);
        
        // Save sample submissions
        const sampleSubmissions = [
            {
                formId: sampleForm.id,
                timestamp: new Date().toISOString(),
                data: {
                    'Full Name': 'John Doe',
                    'Email Address': 'john@example.com',
                    'Subject': 'General Inquiry',
                    'Message': 'This is a sample submission.'
                }
            }
        ];
        
        localStorage.setItem('sfb_sample_form', JSON.stringify(sampleForm));
        localStorage.setItem('sfb_submissions', JSON.stringify(sampleSubmissions));
    }
    
    // Toast notifications
    static showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="fas fa-${this.getToastIcon(type)}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Remove toast after 5 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 5000);
    }
    
    static getToastIcon(type) {
        switch(type) {
            case 'success': return 'check-circle';
            case 'error': return 'exclamation-circle';
            case 'warning': return 'exclamation-triangle';
            default: return 'info-circle';
        }
    }
}

// Preview Manager
class PreviewManager {
    static runPreview() {
        const formPreview = document.getElementById('formPreview');
        formPreview.innerHTML = '';
        
        if (!FormBuilder.currentForm) return;
        
        // Get current page (for multi-page forms, we'd show the first page in preview)
        const page = FormBuilder.currentForm.pages[0];
        
        page.fields.forEach(field => {
            const fieldEl = this.createPreviewField(field);
            formPreview.appendChild(fieldEl);
        });
        
        // Add submit button
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn btn-primary';
        submitBtn.textContent = FormBuilder.currentForm.settings.submitText || 'Submit';
        submitBtn.addEventListener('click', () => this.handleSubmit());
        formPreview.appendChild(submitBtn);
        
        // Add debug info
        this.updateDebugLog('Preview loaded with ' + page.fields.length + ' fields');
    }
    
    static createPreviewField(field) {
        const fieldEl = document.createElement('div');
        fieldEl.className = 'preview-field';
        fieldEl.dataset.fieldId = field.id;
        
        const label = document.createElement('label');
        label.textContent = field.label;
        if (field.required) {
            label.innerHTML += ' <span class="required">*</span>';
        }
        
        fieldEl.appendChild(label);
        
        let input;
        switch(field.type) {
            case 'text':
                input = document.createElement('input');
                input.type = 'text';
                input.placeholder = field.placeholder;
                break;
            case 'textarea':
                input = document.createElement('textarea');
                input.placeholder = field.placeholder;
                break;
            case 'number':
                input = document.createElement('input');
                input.type = 'number';
                input.placeholder = field.placeholder;
                break;
            case 'email':
                input = document.createElement('input');
                input.type = 'email';
                input.placeholder = field.placeholder;
                break;
            case 'phone':
                input = document.createElement('input');
                input.type = 'tel';
                input.placeholder = field.placeholder;
                break;
            case 'date':
                input = document.createElement('input');
                input.type = 'date';
                break;
            case 'select':
                input = document.createElement('select');
                const defaultOption = document.createElement('option');
                defaultOption.value = '';
                defaultOption.textContent = field.placeholder || 'Select an option';
                input.appendChild(defaultOption);
                
                if (field.properties.options) {
                    field.properties.options.forEach(option => {
                        const opt = document.createElement('option');
                        opt.value = option;
                        opt.textContent = option;
                        input.appendChild(opt);
                    });
                }
                break;
            case 'radio':
                const radioGroup = document.createElement('div');
                radioGroup.className = 'radio-group';
                
                if (field.properties.options) {
                    field.properties.options.forEach((option, index) => {
                        const wrapper = document.createElement('div');
                        wrapper.className = 'radio-option';
                        
                        const radio = document.createElement('input');
                        radio.type = 'radio';
                        radio.name = field.id;
                        radio.value = option;
                        radio.id = `${field.id}_${index}`;
                        
                        const radioLabel = document.createElement('label');
                        radioLabel.htmlFor = `${field.id}_${index}`;
                        radioLabel.textContent = option;
                        
                        wrapper.appendChild(radio);
                        wrapper.appendChild(radioLabel);
                        radioGroup.appendChild(wrapper);
                    });
                }
                
                fieldEl.appendChild(radioGroup);
                return fieldEl;
            case 'checkbox':
                input = document.createElement('input');
                input.type = 'checkbox';
                input.id = field.id;
                
                const checkboxLabel = document.createElement('label');
                checkboxLabel.htmlFor = field.id;
                checkboxLabel.textContent = field.label;
                
                fieldEl.innerHTML = '';
                fieldEl.appendChild(input);
                fieldEl.appendChild(checkboxLabel);
                return fieldEl;
            default:
                input = document.createElement('input');
                input.type = 'text';
                input.placeholder = 'Preview field';
        }
        
        if (input) {
            input.id = field.id;
            input.name = field.key;
            fieldEl.appendChild(input);
        }
        
        return fieldEl;
    }
    
    static handleSubmit() {
        const formPreview = document.getElementById('formPreview');
        const inputs = formPreview.querySelectorAll('input, textarea, select');
        const data = {};
        let isValid = true;
        
        inputs.forEach(input => {
            if (input.type === 'checkbox') {
                data[input.name || input.id] = input.checked;
            } else if (input.type === 'radio') {
                if (input.checked) {
                    data[input.name] = input.value;
                }
            } else if (input.tagName === 'SELECT' || input.type !== 'radio') {
                data[input.name || input.id] = input.value;
            }
        });
        
        // Simple validation - check required fields
        FormBuilder.currentForm.pages[0].fields.forEach(field => {
            if (field.required && (!data[field.id] || data[field.id].trim() === '')) {
                isValid = false;
                const input = formPreview.querySelector(`#${field.id}`);
                if (input) {
                    input.style.borderColor = 'var(--danger-color)';
                }
            }
        });
        
        if (!isValid) {
            FormBuilder.showToast('Please fill in all required fields', 'error');
            return;
        }
        
        // Save submission
        this.saveSubmission(data);
        
        // Show success message
        FormBuilder.showToast(FormBuilder.currentForm.settings.successMessage, 'success');
        
        // Reset form
        inputs.forEach(input => {
            if (input.type === 'checkbox') {
                input.checked = false;
            } else if (input.type === 'radio') {
                input.checked = false;
            } else {
                input.value = '';
            }
            
            if (input.style) {
                input.style.borderColor = '';
            }
        });
    }
    
    static saveSubmission(data) {
        const submissions = JSON.parse(localStorage.getItem('sfb_submissions') || '[]');
        
        submissions.push({
            formId: FormBuilder.currentForm.id,
            timestamp: new Date().toISOString(),
            data: data
        });
        
        localStorage.setItem('sfb_submissions', JSON.stringify(submissions));
        this.updateDebugLog('Submission saved successfully');
    }
    
    static updateDebugLog(message) {
        const debugLog = document.getElementById('debugLog');
        const entry = document.createElement('div');
        entry.className = 'debug-entry';
        entry.innerHTML = `
            <span class="time">${new Date().toLocaleTimeString()}</span>
            <span class="message">${message}</span>
        `;
        
        debugLog.appendChild(entry);
        debugLog.scrollTop = debugLog.scrollHeight;
    }
}

// Export Manager
class ExportManager {
    static exportAsJSON() {
        if (!FormBuilder.currentForm) return;
        
        const dataStr = JSON.stringify(FormBuilder.currentForm, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `form-${FormBuilder.currentForm.title.toLowerCase().replace(/\s+/g, '-')}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        FormBuilder.showToast('Form exported as JSON', 'success');
    }
    
    static exportAsHTML() {
        if (!FormBuilder.currentForm) return;
        
        // Create a simplified HTML version of the form
        let html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${FormBuilder.currentForm.title}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
        .form-field { margin-bottom: 20px; }
        label { display: block; margin-bottom: 5px; font-weight: bold; }
        input, textarea, select { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
        .required { color: #e74c3c; }
        button { background-color: #4361ee; color: white; padding: 12px 24px; border: none; border-radius: 4px; cursor: pointer; }
    </style>
</head>
<body>
    <h1>${FormBuilder.currentForm.title}</h1>
    <form id="embeddedForm">
`;
        
        // Add form fields
        FormBuilder.currentForm.pages[0].fields.forEach(field => {
            html += `
        <div class="form-field">
            <label>${field.label}${field.required ? ' <span class="required">*</span>' : ''}</label>
            ${this.getFieldHTML(field)}
        </div>
`;
        });
        
        html += `
        <button type="submit">${FormBuilder.currentForm.settings.submitText || 'Submit'}</button>
    </form>
    
    <script>
        document.getElementById('embeddedForm').addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you for your submission!');
            this.reset();
        });
    </script>
</body>
</html>`;
        
        const dataStr = html;
        const dataUri = 'data:text/html;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `form-${FormBuilder.currentForm.title.toLowerCase().replace(/\s+/g, '-')}.html`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        FormBuilder.showToast('Form exported as HTML', 'success');
    }
    
    static getFieldHTML(field) {
        switch(field.type) {
            case 'textarea':
                return `<textarea name="${field.key}" placeholder="${field.placeholder}" ${field.required ? 'required' : ''}></textarea>`;
            case 'select':
                let options = `<option value="">${field.placeholder || 'Select an option'}</option>`;
                if (field.properties.options) {
                    field.properties.options.forEach(opt => {
                        options += `<option value="${opt}">${opt}</option>`;
                    });
                }
                return `<select name="${field.key}" ${field.required ? 'required' : ''}>${options}</select>`;
            case 'radio':
                let radios = '';
                if (field.properties.options) {
                    field.properties.options.forEach((opt, i) => {
                        radios += `<div><input type="radio" name="${field.key}" value="${opt}" id="${field.key}_${i}"> <label for="${field.key}_${i}">${opt}</label></div>`;
                    });
                }
                return radios;
            case 'checkbox':
                return `<input type="checkbox" name="${field.key}" id="${field.key}"> <label for="${field.key}">${field.label}</label>`;
            default:
                return `<input type="${field.type}" name="${field.key}" placeholder="${field.placeholder}" ${field.required ? 'required' : ''}>`;
        }
    }
    
    static copyEmbedCode() {
        if (!FormBuilder.currentForm) return;
        
        const embedCode = `<iframe src="form-${FormBuilder.currentForm.title.toLowerCase().replace(/\s+/g, '-')}.html" width="100%" height="500" frameborder="0"></iframe>`;
        
        navigator.clipboard.writeText(embedCode).then(() => {
            FormBuilder.showToast('Embed code copied to clipboard', 'success');
        }).catch(err => {
            FormBuilder.showToast('Failed to copy embed code', 'error');
        });
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    FormBuilder.init();
});