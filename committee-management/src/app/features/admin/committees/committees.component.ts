import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommitteeService } from '../../../core/services/committee.service';
import { ToastrService } from 'ngx-toastr';
import { Committee, CommitteeStatus, CommitteeType } from '../../../core/models/committee.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-committees',
  templateUrl: './committees.component.html',
  styleUrls: ['./committees.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
,
  standalone: false
})
export class CommitteesComponent implements OnInit {
  // Data Properties
  committees: Committee[] = [];
  filteredCommitteesData: Committee[] = [];
  users: User[] = []; // For head selection dropdown

  // State Properties
  loading = false;
  showModal = false;
  editingCommittee: Committee | null = null;
  
  // Filter Properties
  searchTerm = '';
  selectedStatus: CommitteeStatus | 'all' = 'all';
  selectedType: CommitteeType | 'all' = 'all';

  // Form
  committeeForm!: FormGroup;

  // Constants
  statuses: (CommitteeStatus | 'all')[] = ['all', 'active', 'inactive', 'dissolved'];
  types: (CommitteeType | 'all')[] = ['all', 'standing', 'ad-hoc', 'special'];

  statusLabels: { [key in CommitteeStatus | 'all']: string } = {
    'all': 'All Status',
    'active': 'Active',
    'inactive': 'Inactive',
    'dissolved': 'Dissolved'
  };

  typeLabels: { [key in CommitteeType | 'all']: string } = {
    'all': 'All Types',
    'standing': 'Standing',
    'ad-hoc': 'Ad-hoc',
    'special': 'Special',
    'advisory': 'Advisory'
  };

  constructor(
    private committeeService: CommitteeService,
    private toastr: ToastrService,
    private fb: FormBuilder
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadCommittees();
    this.loadUsers(); // Load users for committee head dropdown
  }

  /**
   * Initialize the reactive form with validators
   */
  private initializeForm(): void {
    this.committeeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      type: ['', Validators.required],
      status: ['active', Validators.required],
      description: ['', Validators.required],
      startDate: ['', Validators.required],
      head: ['', Validators.required],
      budget: [0, [Validators.required, Validators.min(0)]]
    });
  }

  /**
   * Load all committees from the API
   */
  loadCommittees(): void {
    this.loading = true;
    const filters = {
      search: this.searchTerm || undefined,
      status: this.selectedStatus !== 'all' ? this.selectedStatus : undefined,
      type: this.selectedType !== 'all' ? this.selectedType : undefined
    };

    this.committeeService.getAll(filters).subscribe({
      next: (response) => {
        this.committees = response.data;
        this.updateFilteredCommittees();
        this.loading = false;
      },
      error: (error) => {
        this.toastr.error('Failed to load committees', 'Error');
        console.error('Error loading committees:', error);
        this.loading = false;
      }
    });
  }

  /**
   * Load users for committee head dropdown (mock data for now)
   */
  private loadUsers(): void {
    // TODO: Load from UserService when available
    // For now, use mock data
    this.users = [
      { id: '1', name: 'John Doe', email: 'john@example.com', role: 'admin' } as any,
      { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'committee_head' } as any,
      { id: '3', name: 'Mike Johnson', email: 'mike@example.com', role: 'committee_head' } as any
    ];
  }

  /**
   * Update filtered committees based on current filters
   */
  private updateFilteredCommittees(): void {
    this.filteredCommitteesData = this.committees.filter(committee => {
      const matchesSearch = !this.searchTerm || 
        committee.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        committee.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesStatus = this.selectedStatus === 'all' || committee.status === this.selectedStatus;
      const matchesType = this.selectedType === 'all' || committee.type === this.selectedType;

      return matchesSearch && matchesStatus && matchesType;
    });
  }

  /**
   * Getter for filtered committees (used in template)
   */
  get filteredCommittees(): Committee[] {
    return this.filteredCommitteesData;
  }

  /**
   * Open modal for creating a new committee
   */
  openCreateModal(): void {
    this.editingCommittee = null;
    this.committeeForm.reset();
    this.committeeForm.patchValue({ status: 'active' });
    this.showModal = true;
  }

  /**
   * Open modal for editing an existing committee
   */
  openEditModal(committee: Committee): void {
    this.editingCommittee = committee;
    const headId = typeof committee.head === 'string' ? committee.head : (committee.head as any)?.id || '';
    this.committeeForm.patchValue({
      name: committee.name,
      type: committee.type,
      status: committee.status,
      description: committee.description,
      startDate: committee.startDate,
      head: headId,
      budget: committee.budget || 0
    });
    this.showModal = true;
  }

  /**
   * Close the modal
   */
  closeModal(): void {
    this.showModal = false;
    this.editingCommittee = null;
    this.committeeForm.reset();
  }

  /**
   * Save committee (create or update)
   */
  saveCommittee(): void {
    if (this.committeeForm.invalid) {
      this.toastr.warning('Please fill all required fields', 'Validation Error');
      return;
    }

    const formData = this.committeeForm.value;
    const operation = this.editingCommittee 
      ? this.committeeService.update(this.editingCommittee.id!, formData)
      : this.committeeService.create(formData);

    operation.subscribe({
      next: (response) => {
        if (this.editingCommittee) {
          this.toastr.success('Committee updated successfully', 'Success');
          const index = this.committees.findIndex(c => c.id === response.id);
          if (index !== -1) {
            this.committees[index] = response;
          }
        } else {
          this.toastr.success('Committee created successfully', 'Success');
          this.committees.push(response);
        }
        this.updateFilteredCommittees();
        this.closeModal();
      },
      error: (error) => {
        this.toastr.error(
          error?.error?.message || 'Failed to save committee',
          'Error'
        );
        console.error('Error saving committee:', error);
      }
    });
  }

  /**
   * Delete a committee by ID
   */
  deleteCommittee(id: string): void {
    if (!confirm('Are you sure you want to delete this committee?')) {
      return;
    }

    this.committeeService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Committee deleted successfully', 'Success');
        this.committees = this.committees.filter(c => c.id !== id);
        this.updateFilteredCommittees();
      },
      error: (error) => {
        this.toastr.error(
          error?.error?.message || 'Failed to delete committee',
          'Error'
        );
        console.error('Error deleting committee:', error);
      }
    });
  }

  /**
   * Handle search input change
   */
  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.updateFilteredCommittees();
  }

  /**
   * Handle status filter change
   */
  onStatusChange(status: CommitteeStatus | 'all'): void {
    this.selectedStatus = status;
    this.loadCommittees();
  }

  /**
   * Handle type filter change
   */
  onTypeChange(type: CommitteeType | 'all'): void {
    this.selectedType = type;
    this.loadCommittees();
  }

  /**
   * Get the status badge class for styling
   */
  getStatusClass(status: CommitteeStatus): string {
    return `status-${status}`;
  }

  /**
   * Get the status label
   */
  getStatusLabel(status: CommitteeStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  /**
   * Get the type label
   */
  getTypeLabel(type: CommitteeType): string {
    const label = this.typeLabels[type];
    return label || type;
  }

  /**
   * Format date for display
   */
  formatDate(date: any): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  /**
   * Get display avatars (up to 3) + overflow count
   */
  getDisplayAvatars(members: any[], maxDisplay: number = 3): any[] {
    return members.slice(0, maxDisplay);
  }

  /**
   * Get overflow count
   */
  getOverflowCount(members: any[], maxDisplay: number = 3): number {
    return Math.max(0, members.length - maxDisplay);
  }

  /**
   * Get initials from name
   */
  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  /**
   * TrackBy function for ngFor performance optimization
   */
  trackByCommitteeId(index: number, committee: Committee): any {
    return committee.id || index;
  }
}
