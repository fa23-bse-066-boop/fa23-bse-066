import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { CommitteeService } from '../../../core/services/committee.service';
import { MemberService } from '../../../core/services/member.service';
import { ToastrService } from 'ngx-toastr';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { Committee } from '../../../core/models/committee.model';
import { User } from '../../../core/models/user.model';

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
,
  standalone: false
})
export class TasksComponent implements OnInit {
  // Data Properties
  tasks: Task[] = [];
  committees: Committee[] = [];
  members: User[] = [];

  // State Properties
  loading = false;
  showModal = false;
  showDetailPanel = false;
  editingTask: Task | null = null;
  selectedTask: Task | null = null;

  // Filter Properties
  selectedCommittee: string | 'all' = 'all';
  selectedAssignee: string | 'all' = 'all';
  selectedPriority: TaskPriority | 'all' = 'all';
  searchTerm = '';

  // Form
  taskForm!: FormGroup;

  // Kanban Columns
  statuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
  statusLabels: { [key in TaskStatus]: string } = {
    'todo': 'To Do',
    'in_progress': 'In Progress',
    'review': 'Review',
    'done': 'Done'
  };

  priorities: TaskPriority[] = ['urgent', 'high', 'medium', 'low'];
  priorityLabels: { [key in TaskPriority]: string } = {
    'urgent': 'Urgent',
    'high': 'High',
    'medium': 'Medium',
    'low': 'Low'
  };

  constructor(
    private taskService: TaskService,
    private committeeService: CommitteeService,
    private memberService: MemberService,
    private toastr: ToastrService,
    private fb: FormBuilder
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadCommittees();
    this.loadMembers();
    this.loadTasks();
  }

  /**
   * Initialize the reactive form
   */
  private initializeForm(): void {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.required],
      committee: ['', Validators.required],
      assignedTo: ['', Validators.required],
      priority: ['medium', Validators.required],
      dueDate: ['', Validators.required]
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
   * Load members for dropdown
   */
  private loadMembers(): void {
    this.memberService.getAll().subscribe({
      next: (response) => {
        this.members = response.data;
      },
      error: (error) => {
        console.error('Error loading members:', error);
      }
    });
  }

  /**
   * Load all tasks
   */
  loadTasks(): void {
    this.loading = true;
    const filters = {
      committee: this.selectedCommittee !== 'all' ? this.selectedCommittee : undefined,
      assignedTo: this.selectedAssignee !== 'all' ? this.selectedAssignee : undefined,
      priority: this.selectedPriority !== 'all' ? this.selectedPriority : undefined,
      search: this.searchTerm || undefined
    };

    this.taskService.getAll(filters).subscribe({
      next: (response) => {
        this.tasks = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.toastr.error('Failed to load tasks', 'Error');
        this.loading = false;
      }
    });
  }

  /**
   * Get filtered tasks by status
   */
  getTasksByStatus(status: TaskStatus): Task[] {
    return this.tasks.filter(task => task.status === status);
  }

  /**
   * Get count of tasks for a status
   */
  getTaskCount(status: TaskStatus): number {
    return this.getTasksByStatus(status).length;
  }

  /**
   * Open modal for creating a new task
   */
  openCreateModal(): void {
    this.editingTask = null;
    this.taskForm.reset({ priority: 'medium', status: 'todo' });
    this.showModal = true;
  }

  /**
   * Open modal for editing a task
   */
  openEditModal(task: Task): void {
    this.editingTask = task;
    const dueDate = task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '';
    const assignedToId = typeof task.assignedTo === 'string' ? task.assignedTo : (task.assignedTo as any)?.id || '';
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      committee: task.committee || '',
      assignedTo: assignedToId,
      priority: task.priority,
      dueDate: dueDate
    });
    this.showModal = true;
  }

  /**
   * Close the modal
   */
  closeModal(): void {
    this.showModal = false;
    this.editingTask = null;
    this.taskForm.reset();
  }

  /**
   * Close detail panel
   */
  closeDetailPanel(): void {
    this.showDetailPanel = false;
    this.selectedTask = null;
  }

  /**
   * View task details
   */
  viewTaskDetails(task: Task): void {
    this.selectedTask = task;
    this.showDetailPanel = true;
  }

  /**
   * Save task
   */
  saveTask(): void {
    if (this.taskForm.invalid) {
      this.toastr.warning('Please fill all required fields', 'Validation Error');
      return;
    }

    const formData = this.taskForm.value;
    const operation = this.editingTask
      ? this.taskService.update(this.editingTask.id!, formData)
      : this.taskService.create(formData);

    operation.subscribe({
      next: () => {
        this.toastr.success(
          this.editingTask ? 'Task updated successfully' : 'Task created successfully',
          'Success'
        );
        this.loadTasks();
        this.closeModal();
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || 'Failed to save task', 'Error');
      }
    });
  }

  /**
   * Delete a task
   */
  deleteTask(id: string, title: string): void {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    this.taskService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Task deleted successfully', 'Success');
        this.loadTasks();
        this.closeDetailPanel();
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || 'Failed to delete task', 'Error');
      }
    });
  }

  /**
   * Update task status
   */
  updateTaskStatus(taskId: string, newStatus: TaskStatus): void {
    this.taskService.updateStatus(taskId, newStatus).subscribe({
      next: () => {
        this.toastr.success('Task status updated', 'Success');
        this.loadTasks();
      },
      error: (error) => {
        this.toastr.error('Failed to update status', 'Error');
      }
    });
  }

  onTaskStatusChange(taskId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    this.updateTaskStatus(taskId, status);
  }

  /**
   * Add comment to task
   */
  addComment(taskId: string, comment: string): void {
    if (!comment.trim()) {
      this.toastr.warning('Please enter a comment', 'Validation Error');
      return;
    }

    this.taskService.addComment(taskId, comment).subscribe({
      next: () => {
        this.toastr.success('Comment added successfully', 'Success');
        this.loadTasks();
      },
      error: (error) => {
        this.toastr.error('Failed to add comment', 'Error');
      }
    });
  }

  /**
   * Handle committee filter
   */
  onCommitteeChange(id: string | 'all'): void {
    this.selectedCommittee = id;
    this.loadTasks();
  }

  /**
   * Handle assignee filter
   */
  onAssigneeChange(id: string | 'all'): void {
    this.selectedAssignee = id;
    this.loadTasks();
  }

  /**
   * Handle priority filter
   */
  onPriorityChange(priority: TaskPriority | 'all'): void {
    this.selectedPriority = priority;
    this.loadTasks();
  }

  /**
   * Handle search
   */
  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.loadTasks();
  }

  /**
   * Get priority label
   */
  getPriorityLabel(priority: TaskPriority): string {
    return this.priorityLabels[priority] || priority;
  }

  /**
   * Get priority color class
   */
  getPriorityClass(priority: TaskPriority): string {
    return `priority-${priority}`;
  }

  /**
   * Format date
   */
  formatDate(date: any): string {
    if (!date) return 'No due date';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  /**
   * Get days until due date
   */
  getDaysUntilDue(dueDate: any): number {
    if (!dueDate) return -1;
    const today = new Date();
    const due = new Date(dueDate);
    const diff = due.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  }

  /**
   * Check if task is overdue
   */
  isOverdue(dueDate: any): boolean {
    return this.getDaysUntilDue(dueDate) < 0;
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

  getAssigneeName(task: Task): string {
    return typeof task.assignedTo === 'string' ? 'Unassigned' : task.assignedTo.name;
  }

  getAttachmentName(attachment: string | { name: string }): string {
    return typeof attachment === 'string' ? attachment : attachment.name;
  }

  /**
   * TrackBy function for ngFor performance optimization
   */
  trackByTaskId(index: number, task: any): any {
    return task.id || index;
  }

  /**
   * TrackBy function for Kanban columns
   */
  trackByStatusId(index: number, status: TaskStatus): any {
    return status;
  }
}
