import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MemberService } from '../../../core/services/member.service';
import { ToastrService } from 'ngx-toastr';
import { User, UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-members',
  templateUrl: './members.component.html',
  styleUrls: ['./members.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
,
  standalone: false
})
export class MembersComponent implements OnInit {
  // Data Properties
  members: User[] = [];
  filteredMembers: User[] = [];

  // State Properties
  loading = false;
  showModal = false;
  editingMember: User | null = null;

  // Filter Properties
  searchTerm = '';
  selectedRole: string | 'all' = 'all';
  selectedStatus: string | 'all' = 'all';

  // Form
  memberForm!: FormGroup;

  // Pagination
  itemsPerPage = 10;
  currentPage = 1;
  totalItems = 0;

  // Constants
  roles: (string | 'all')[] = ['all', 'superadmin', 'admin', 'committee_head', 'member'];
  statuses: (string | 'all')[] = ['all', 'active', 'inactive'];

  roleLabels: { [key: string]: string } = {
    'superadmin': 'Super Admin',
    'admin': 'Admin',
    'committee_head': 'Committee Head',
    'member': 'Member'
  };

  constructor(
    private memberService: MemberService,
    private toastr: ToastrService,
    private fb: FormBuilder
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadMembers();
  }

  /**
   * Initialize the reactive form with validators
   */
  private initializeForm(): void {
    this.memberForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[\d\s\-()]+$/)]],
      department: ['', Validators.required],
      role: ['member', Validators.required],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  /**
   * Custom validator for password match
   */
  private passwordMatchValidator(group: FormGroup): { [key: string]: any } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  /**
   * Load all members with filters
   */
  loadMembers(): void {
    this.loading = true;
    const filters = {
      search: this.searchTerm || undefined,
      role: this.selectedRole !== 'all' ? this.selectedRole : undefined,
      status: this.selectedStatus !== 'all' ? this.selectedStatus : undefined,
      page: this.currentPage,
      limit: this.itemsPerPage
    };

    this.memberService.getAll(filters).subscribe({
      next: (response) => {
        this.members = response.data;
        this.totalItems = response.total;
        this.updateFilteredMembers();
        this.loading = false;
      },
      error: (error) => {
        this.toastr.error('Failed to load members', 'Error');
        console.error('Error loading members:', error);
        this.loading = false;
      }
    });
  }

  /**
   * Update filtered members based on search
   */
  private updateFilteredMembers(): void {
    this.filteredMembers = this.members.filter(member => {
      const matchesSearch = !this.searchTerm ||
        member.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
    });
  }

  /**
   * Get paginated members
   */
  get paginatedMembers(): User[] {
    return this.filteredMembers;
  }

  /**
   * Get total pages
   */
  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  /**
   * Open modal for creating a new member
   */
  openCreateModal(): void {
    this.editingMember = null;
    this.memberForm.reset({ role: 'member' });
    // Remove password validator for edit mode
    this.memberForm.get('password')?.setValidators([Validators.required]);
    this.memberForm.get('confirmPassword')?.setValidators([Validators.required]);
    this.memberForm.get('password')?.updateValueAndValidity();
    this.memberForm.get('confirmPassword')?.updateValueAndValidity();
    this.showModal = true;
  }

  /**
   * Open modal for editing a member
   */
  openEditModal(member: User): void {
    this.editingMember = member;
    // Make password optional in edit mode
    this.memberForm.patchValue({
      name: member.name,
      email: member.email,
      phone: member.phone,
      department: member.department,
      role: member.role
    });
    this.memberForm.get('password')?.clearValidators();
    this.memberForm.get('confirmPassword')?.clearValidators();
    this.memberForm.get('password')?.updateValueAndValidity();
    this.memberForm.get('confirmPassword')?.updateValueAndValidity();
    this.showModal = true;
  }

  /**
   * Close the modal
   */
  closeModal(): void {
    this.showModal = false;
    this.editingMember = null;
    this.memberForm.reset();
  }

  /**
   * Save member
   */
  saveMember(): void {
    if (this.memberForm.invalid) {
      this.toastr.warning('Please fill all required fields', 'Validation Error');
      return;
    }

    const formData = this.memberForm.value;
    const operation = this.editingMember
      ? this.memberService.update(this.editingMember.id!, formData)
      : this.memberService.create(formData);

    operation.subscribe({
      next: (response) => {
        if (this.editingMember) {
          this.toastr.success('Member updated successfully', 'Success');
        } else {
          this.toastr.success('Member created successfully', 'Success');
        }
        this.loadMembers();
        this.closeModal();
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || 'Failed to save member', 'Error');
      }
    });
  }

  /**
   * Delete a member
   */
  deleteMember(id: string, name: string): void {
    if (!confirm(`Are you sure you want to delete ${name}?`)) {
      return;
    }

    this.memberService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Member deleted successfully', 'Success');
        this.loadMembers();
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || 'Failed to delete member', 'Error');
      }
    });
  }

  /**
   * Toggle member active/inactive status
   */
  toggleStatus(member: User): void {
    const newStatus = !member.active;
    this.memberService.toggleStatus(member.id!, newStatus).subscribe({
      next: () => {
        member.active = newStatus;
        this.toastr.success(
          `Member ${newStatus ? 'activated' : 'deactivated'} successfully`,
          'Success'
        );
      },
      error: (error) => {
        this.toastr.error('Failed to update member status', 'Error');
      }
    });
  }

  /**
   * Reset member password
   */
  resetPassword(member: User): void {
    if (!confirm(`Reset password for ${member.name}?`)) {
      return;
    }

    this.memberService.resetPassword(member.id!).subscribe({
      next: (response) => {
        this.toastr.success(`Temporary password: ${response.tempPassword}`, 'Password Reset');
        this.closeModal();
      },
      error: (error) => {
        this.toastr.error('Failed to reset password', 'Error');
      }
    });
  }

  /**
   * Handle search input change
   */
  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.currentPage = 1;
    this.loadMembers();
  }

  /**
   * Handle role filter change
   */
  onRoleChange(role: string | 'all'): void {
    this.selectedRole = role;
    this.currentPage = 1;
    this.loadMembers();
  }

  /**
   * Handle status filter change
   */
  onStatusChange(status: string | 'all'): void {
    this.selectedStatus = status;
    this.currentPage = 1;
    this.loadMembers();
  }

  /**
   * Change page
   */
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadMembers();
    }
  }

  /**
   * Get role label
   */
  getRoleLabel(role: string): string {
    return this.roleLabels[role] || role;
  }

  /**
   * Get status display
   */
  getStatusDisplay(active: boolean): string {
    return active ? 'Active' : 'Inactive';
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
   * View member profile (placeholder)
   */
  viewProfile(member: User): void {
    this.toastr.info(`View profile for ${member.name}`, 'Profile');
  }

  /**
   * TrackBy function for ngFor performance optimization
   */
  trackByMemberId(index: number, member: User): any {
    return member.id || index;
  }
}
