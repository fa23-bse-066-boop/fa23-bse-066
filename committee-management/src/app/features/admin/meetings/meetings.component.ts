import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MeetingService } from '../../../core/services/meeting.service';
import { CommitteeService } from '../../../core/services/committee.service';
import { ToastrService } from 'ngx-toastr';
import { AttendanceRecord, Meeting } from '../../../core/models/meeting.model';
import { Committee } from '../../../core/models/committee.model';

type MeetingStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled';

@Component({
  selector: 'app-meetings',
  templateUrl: './meetings.component.html',
  styleUrls: ['./meetings.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
,
  standalone: false
})
export class MeetingsComponent implements OnInit {
  // Data Properties
  meetings: Meeting[] = [];
  committees: Committee[] = [];
  filteredMeetings: Meeting[] = [];

  // State Properties
  loading = false;
  showModal = false;
  showDetailPanel = false;
  editingMeeting: Meeting | null = null;
  selectedMeeting: Meeting | null = null;
  viewType: 'list' | 'calendar' = 'list';

  // Filter Properties
  searchTerm = '';
  selectedCommittee: string | 'all' = 'all';
  selectedStatus: MeetingStatus | 'all' = 'all';
  dateRangeStart = '';
  dateRangeEnd = '';

  // Form
  meetingForm!: FormGroup;

  // Pagination
  itemsPerPage = 10;
  currentPage = 1;
  totalItems = 0;

  // Constants
  statuses: (MeetingStatus | 'all')[] = ['all', 'scheduled', 'ongoing', 'completed', 'cancelled'];

  statusLabels: { [key in MeetingStatus | 'all']: string } = {
    'all': 'All Status',
    'scheduled': 'Scheduled',
    'ongoing': 'Ongoing',
    'completed': 'Completed',
    'cancelled': 'Cancelled'
  };

  constructor(
    private meetingService: MeetingService,
    private committeeService: CommitteeService,
    private toastr: ToastrService,
    private fb: FormBuilder
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadCommittees();
    this.loadMeetings();
  }

  /**
   * Initialize the reactive form
   */
  private initializeForm(): void {
    this.meetingForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      committee: ['', Validators.required],
      date: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      venue: ['', Validators.required],
      agenda: ['', Validators.required],
      notes: ['']
    });
  }

  /**
   * Load committees for dropdown
   */
  private loadCommittees(): void {
    this.committeeService.getAll().subscribe({
      next: (response) => {
        this.committees = response.data;
      },
      error: (error) => {
        console.error('Error loading committees:', error);
      }
    });
  }

  /**
   * Load all meetings
   */
  loadMeetings(): void {
    this.loading = true;
    const filters = {
      search: this.searchTerm || undefined,
      committee: this.selectedCommittee !== 'all' ? this.selectedCommittee : undefined,
      status: this.selectedStatus !== 'all' ? this.selectedStatus : undefined,
      startDate: this.dateRangeStart || undefined,
      endDate: this.dateRangeEnd || undefined,
      page: this.currentPage,
      limit: this.itemsPerPage
    };

    this.meetingService.getAll(filters).subscribe({
      next: (response) => {
        this.meetings = response.data;
        this.totalItems = response.total;
        this.updateFilteredMeetings();
        this.loading = false;
      },
      error: (error) => {
        this.toastr.error('Failed to load meetings', 'Error');
        this.loading = false;
      }
    });
  }

  /**
   * Update filtered meetings
   */
  private updateFilteredMeetings(): void {
    this.filteredMeetings = this.meetings.filter(meeting => {
      const matchesSearch = !this.searchTerm ||
        meeting.title.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
    });
  }

  /**
   * Get paginated meetings
   */
  get paginatedMeetings(): Meeting[] {
    return this.filteredMeetings;
  }

  /**
   * Get total pages
   */
  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  /**
   * Toggle between list and calendar view
   */
  toggleView(view: 'list' | 'calendar'): void {
    this.viewType = view;
  }

  /**
   * Open modal for creating a new meeting
   */
  openCreateModal(): void {
    this.editingMeeting = null;
    this.meetingForm.reset();
    this.showModal = true;
  }

  /**
   * Open modal for editing a meeting
   */
  openEditModal(meeting: Meeting): void {
    this.editingMeeting = meeting;
    const date = new Date(meeting.agenda).toISOString().split('T')[0];
    this.meetingForm.patchValue({
      title: meeting.title,
      committee: meeting.committee || '',
      date: date,
      startTime: '09:00',
      endTime: '10:00',
      venue: meeting.venue || '',
      agenda: meeting.agenda,
      notes: meeting.notes || ''
    });
    this.showModal = true;
  }

  /**
   * Close the modal
   */
  closeModal(): void {
    this.showModal = false;
    this.editingMeeting = null;
    this.meetingForm.reset();
  }

  /**
   * Close detail panel
   */
  closeDetailPanel(): void {
    this.showDetailPanel = false;
    this.selectedMeeting = null;
  }

  /**
   * View meeting details
   */
  viewMeetingDetails(meeting: Meeting): void {
    this.selectedMeeting = meeting;
    this.showDetailPanel = true;
  }

  /**
   * Save meeting
   */
  saveMeeting(): void {
    if (this.meetingForm.invalid) {
      this.toastr.warning('Please fill all required fields', 'Validation Error');
      return;
    }

    const formData = this.meetingForm.value;
    const operation = this.editingMeeting
      ? this.meetingService.update(this.editingMeeting.id!, formData)
      : this.meetingService.create(formData);

    operation.subscribe({
      next: () => {
        this.toastr.success(
          this.editingMeeting ? 'Meeting updated successfully' : 'Meeting created successfully',
          'Success'
        );
        this.loadMeetings();
        this.closeModal();
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || 'Failed to save meeting', 'Error');
      }
    });
  }

  /**
   * Delete a meeting
   */
  deleteMeeting(id: string, title: string): void {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    this.meetingService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Meeting deleted successfully', 'Success');
        this.loadMeetings();
        this.closeDetailPanel();
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || 'Failed to delete meeting', 'Error');
      }
    });
  }

  /**
   * Update meeting status
   */
  updateStatus(meetingId: string, newStatus: MeetingStatus): void {
    this.meetingService.getOne(meetingId).subscribe((meeting: any) => {
      meeting.status = newStatus;
      this.meetingService.update(meetingId, meeting).subscribe({
        next: () => {
          this.toastr.success('Meeting status updated', 'Success');
          this.loadMeetings();
        },
        error: (error) => {
          this.toastr.error('Failed to update status', 'Error');
        }
      });
    });
  }

  /**
   * Add meeting minutes
   */
  addMinutes(meetingId: string, minutes: string): void {
    if (!minutes.trim()) {
      this.toastr.warning('Please enter minutes', 'Validation Error');
      return;
    }

    this.meetingService.addMinutes(meetingId, minutes).subscribe({
      next: () => {
        this.toastr.success('Minutes saved successfully', 'Success');
        this.loadMeetings();
      },
      error: (error) => {
        this.toastr.error('Failed to save minutes', 'Error');
      }
    });
  }

  /**
   * Handle search
   */
  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.currentPage = 1;
    this.loadMeetings();
  }

  /**
   * Handle committee filter
   */
  onCommitteeChange(id: string | 'all'): void {
    this.selectedCommittee = id;
    this.currentPage = 1;
    this.loadMeetings();
  }

  /**
   * Handle status filter
   */
  onStatusChange(status: MeetingStatus | 'all'): void {
    this.selectedStatus = status;
    this.currentPage = 1;
    this.loadMeetings();
  }

  /**
   * Change page
   */
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadMeetings();
    }
  }

  /**
   * Get status label with color
   */
  getStatusLabel(status: MeetingStatus): string {
    return this.statusLabels[status] || status;
  }

  /**
   * Format date and time
   */
  formatDateTime(date: any): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  /**
   * Format time
   */
  formatTime(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  /**
   * Get attendee initials
   */
  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getAttendanceCount(meeting: Meeting): number {
    return meeting.attendance?.length || 0;
  }

  getAttendanceMemberName(attendee: AttendanceRecord): string {
    return typeof attendee.member === 'string' ? attendee.member : attendee.member.name;
  }

  isPresent(attendee: AttendanceRecord): boolean {
    return attendee.status === 'present' || attendee.status === 'late';
  }

  /**
   * TrackBy function for ngFor performance optimization
   */
  trackByMeetingId(index: number, meeting: any): any {
    return meeting.id || index;
  }
}
