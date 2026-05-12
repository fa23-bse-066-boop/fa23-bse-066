import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppSettings, SettingsService } from '../../../core/services/settings.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
,
  standalone: false
})
export class SettingsComponent implements OnInit {
  // Active Tab
  activeTab: 'general' | 'users' | 'notifications' = 'general';

  // Forms
  generalForm!: FormGroup;
  userManagementForm!: FormGroup;
  notificationsForm!: FormGroup;

  // State
  loading = false;
  saving = false;
  logoPreview: string | null = null;

  // Settings Data
  settings: AppSettings = {
    general: {
      organizationName: '',
      timezone: 'UTC',
      dateFormat: 'DD/MM/YYYY',
      fiscalYearStart: 1
    },
    userManagement: {
      defaultRole: 'member',
      passwordMinLength: 8,
      passwordRequireSpecialChars: true,
      sessionTimeout: 30
    },
    notifications: {
      emailOnMeetingScheduled: true,
      emailOnTaskAssigned: true,
      inAppAlerts: true,
      dailyDigestEmail: false
    }
  };

  // Dropdown Options
  timezones = ['UTC', 'GMT', 'EST', 'CST', 'MST', 'PST', 'IST', 'JST'];
  dateFormats = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];
  fiscalYears = ['January', 'April', 'July', 'October'];
  roles = [
    { id: 'superadmin', label: 'Super Admin' },
    { id: 'admin', label: 'Admin' },
    { id: 'committee_head', label: 'Committee Head' },
    { id: 'member', label: 'Member' }
  ];

  @ViewChild('fileInput') fileInput?: ElementRef;

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsService,
    private toastr: ToastrService
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    this.loadSettings();
  }

  /**
   * Initialize all form groups
   */
  private initializeForms(): void {
    this.generalForm = this.fb.group({
      organizationName: ['', [Validators.required, Validators.minLength(3)]],
      timezone: ['UTC', Validators.required],
      dateFormat: ['DD/MM/YYYY', Validators.required],
      fiscalYearStart: ['January', Validators.required]
    });

    this.userManagementForm = this.fb.group({
      defaultRole: ['member', Validators.required],
      passwordMinLength: [8, [Validators.required, Validators.min(6), Validators.max(20)]],
      passwordRequireSpecialChars: [true],
      sessionTimeout: [30, [Validators.required, Validators.min(5), Validators.max(480)]]
    });

    this.notificationsForm = this.fb.group({
      emailOnMeetingScheduled: [true],
      emailOnTaskAssigned: [true],
      inAppAlerts: [true],
      dailyDigestEmail: [false]
    });
  }

  /**
   * Load settings from service
   */
  private loadSettings(): void {
    this.loading = true;
    this.settingsService.getSettings().subscribe({
      next: (settings) => {
        this.settings = settings;
        this.populateForms();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading settings:', error);
        this.toastr.error('Failed to load settings', 'Error');
        this.loading = false;
      }
    });
  }

  /**
   * Populate forms with loaded settings
   */
  private populateForms(): void {
    this.generalForm.patchValue(this.settings.general);
    this.userManagementForm.patchValue(this.settings.userManagement);
    this.notificationsForm.patchValue(this.settings.notifications);
  }

  /**
   * Switch active tab
   */
  switchTab(tab: 'general' | 'users' | 'notifications'): void {
    this.activeTab = tab;
  }

  /**
   * Save General Settings
   */
  saveGeneralSettings(): void {
    if (this.generalForm.invalid) {
      this.toastr.error('Please fill all required fields', 'Validation Error');
      return;
    }

    this.saving = true;
    const generalData = { ...this.generalForm.value };
    // Convert months to numbers: Jan=1, Apr=4, Jul=7, Oct=10
    const monthMap: { [key: string]: number } = { 'January': 1, 'April': 4, 'July': 7, 'October': 10 };
    if (typeof generalData.fiscalYearStart === 'string') {
      generalData.fiscalYearStart = monthMap[generalData.fiscalYearStart] || 1;
    }
    
    const updated: Partial<AppSettings> = {
      general: generalData
    };

    this.settingsService.updateSettings(updated).subscribe({
      next: () => {
        this.toastr.success('General settings saved successfully!', 'Saved');
        this.saving = false;
      },
      error: (error) => {
        console.error('Error saving settings:', error);
        this.toastr.error('Failed to save settings', 'Error');
        this.saving = false;
      }
    });
  }

  /**
   * Save User Management Settings
   */
  saveUserManagementSettings(): void {
    if (this.userManagementForm.invalid) {
      this.toastr.error('Please fill all required fields with valid values', 'Validation Error');
      return;
    }

    this.saving = true;
    const updated: Partial<AppSettings> = {
      userManagement: this.userManagementForm.value
    };

    this.settingsService.updateSettings(updated).subscribe({
      next: () => {
        this.toastr.success('User management settings saved successfully!', 'Saved');
        this.saving = false;
      },
      error: (error) => {
        console.error('Error saving settings:', error);
        this.toastr.error('Failed to save settings', 'Error');
        this.saving = false;
      }
    });
  }

  /**
   * Save Notification Settings
   */
  saveNotificationSettings(): void {
    this.saving = true;
    const updated: Partial<AppSettings> = {
      notifications: this.notificationsForm.value
    };

    this.settingsService.updateSettings(updated).subscribe({
      next: () => {
        this.toastr.success('Notification settings saved successfully!', 'Saved');
        this.saving = false;
      },
      error: (error) => {
        console.error('Error saving settings:', error);
        this.toastr.error('Failed to save settings', 'Error');
        this.saving = false;
      }
    });
  }

  /**
   * Handle logo file selection
   */
  onLogoChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const files = target.files;

    if (files && files.length > 0) {
      const file = files[0];

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.toastr.error('Please select an image file', 'Invalid File');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.toastr.error('File size must be less than 5MB', 'File Too Large');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        this.logoPreview = reader.result as string;
      };
      reader.readAsDataURL(file);

      // Upload logo
      this.saving = true;
      this.settingsService.uploadLogo(file).subscribe({
        next: (response) => {
          this.toastr.success('Logo uploaded successfully!', 'Saved');
          this.saving = false;
        },
        error: (error) => {
          console.error('Error uploading logo:', error);
          this.toastr.error('Failed to upload logo', 'Error');
          this.saving = false;
          this.logoPreview = null;
        }
      });
    }
  }

  /**
   * Trigger file input
   */
  selectLogo(): void {
    this.fileInput?.nativeElement.click();
  }

  /**
   * Reset settings to defaults
   */
  resetToDefaults(): void {
    if (confirm('Are you sure you want to reset all settings to defaults? This action cannot be undone.')) {
      this.saving = true;
      this.settingsService.resetToDefaults().subscribe({
        next: () => {
          this.toastr.success('Settings reset to defaults!', 'Reset Complete');
          this.loadSettings();
        },
        error: (error) => {
          console.error('Error resetting settings:', error);
          this.toastr.error('Failed to reset settings', 'Error');
          this.saving = false;
        }
      });
    }
  }

  /**
   * Check if form is valid and dirty
   */
  canSave(form: FormGroup): boolean {
    return form.valid && form.dirty;
  }

  /**
   * Get form control for template
   */
  getControl(form: FormGroup, controlName: string): any {
    return form.get(controlName);
  }

  /**
   * Check if control has error
   */
  hasError(form: FormGroup, controlName: string, errorType: string): boolean {
    const control = form.get(controlName);
    return !!(control && control.hasError(errorType) && (control.dirty || control.touched));
  }
}
