import { Component, OnInit, ViewChild } from '@angular/core';
import { ReportService } from '../../../core/services/report.service';
import { CommitteeService } from '../../../core/services/committee.service';
import { ToastrService } from 'ngx-toastr';
import { Committee } from '../../../core/models/committee.model';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

interface SummaryRow {
  committee: string;
  meetingsHeld: number;
  avgAttendance: number;
  tasksAssigned: number;
  tasksCompleted: number;
  completionRate: number;
}

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
,
  standalone: false
})
export class ReportsComponent implements OnInit {
  // Data Properties
  committees: Committee[] = [];
  summaryData: SummaryRow[] = [];

  // Filter Properties
  selectedCommittee: string | 'all' = 'all';
  dateRangeStart = '';
  dateRangeEnd = '';
  reportType: 'overview' | 'detailed' = 'overview';

  // State
  loading = false;
  sortBy = 'committee';
  sortOrder: 'asc' | 'desc' = 'asc';

  // Chart References
  @ViewChild('meetingChart') meetingChart?: BaseChartDirective;
  @ViewChild('attendanceChart') attendanceChart?: BaseChartDirective;
  @ViewChild('taskChart') taskChart?: BaseChartDirective;
  @ViewChild('activityChart') activityChart?: BaseChartDirective;

  // Chart Data & Options
  meetingChartData!: ChartConfiguration['data'];
  meetingChartOptions!: ChartConfiguration['options'];

  attendanceChartData!: ChartConfiguration['data'];
  attendanceChartOptions!: ChartConfiguration['options'];

  taskChartData!: ChartConfiguration['data'];
  taskChartOptions!: ChartConfiguration['options'];

  activityChartData!: ChartConfiguration['data'];
  activityChartOptions!: ChartConfiguration['options'];

  constructor(
    private reportService: ReportService,
    private committeeService: CommitteeService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadCommittees();
    this.loadReports();
    this.initializeCharts();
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
   * Initialize all charts with dark theme
   */
  private initializeCharts(): void {
    // Chart.js default colors with theme
    const chartColors = {
      grid: 'rgba(255, 255, 255, 0.05)',
      label: '#94a3b8',
      primary: 'rgba(99, 102, 241, 0.8)',
      accent: 'rgba(34, 211, 238, 0.8)',
      success: 'rgba(16, 185, 129, 0.8)',
      warning: 'rgba(245, 158, 11, 0.8)',
      danger: 'rgba(239, 68, 68, 0.8)',
      bg: 'transparent'
    };

    // Meeting Frequency Chart (Bar)
    this.meetingChartData = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Committee A',
          data: [12, 19, 8, 15, 10, 14],
          backgroundColor: chartColors.primary,
          borderRadius: 4
        },
        {
          label: 'Committee B',
          data: [10, 15, 12, 18, 16, 20],
          backgroundColor: chartColors.accent,
          borderRadius: 4
        }
      ]
    };

    this.meetingChartOptions = {
      indexAxis: undefined,
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          labels: { color: chartColors.label, usePointStyle: true }
        }
      },
      scales: {
        y: {
          grid: { color: chartColors.grid },
          ticks: { color: chartColors.label }
        },
        x: {
          grid: { display: false },
          ticks: { color: chartColors.label }
        }
      }
    } as any;

    // Attendance Rate Chart (Doughnut)
    this.attendanceChartData = {
      labels: ['Present', 'Absent', 'Excused'],
      datasets: [
        {
          data: [68, 18, 14],
          backgroundColor: [chartColors.success, chartColors.danger, chartColors.warning],
          borderColor: '#0d0f1a'
        }
      ]
    };

    this.attendanceChartOptions = {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          labels: { color: chartColors.label, usePointStyle: true }
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const value = context.parsed;
              const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `${context.label}: ${percentage}%`;
            }
          }
        }
      }
    } as any;

    // Task Completion Chart (Horizontal Bar)
    this.taskChartData = {
      labels: ['Finance', 'HR', 'Operations', 'IT', 'Marketing'],
      datasets: [
        {
          label: 'Completion Rate %',
          data: [92, 87, 75, 88, 81],
          backgroundColor: chartColors.primary,
          borderRadius: 4
        }
      ]
    };

    this.taskChartOptions = {
      indexAxis: 'y' as const,
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { labels: { color: chartColors.label } }
      },
      scales: {
        x: {
          max: 100,
          grid: { color: chartColors.grid },
          ticks: { color: chartColors.label }
        },
        y: {
          grid: { display: false },
          ticks: { color: chartColors.label }
        }
      }
    } as any;

    // Member Activity Chart (Line) - Dual Axis
    this.activityChartData = {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
      datasets: [
        {
          label: 'Meetings',
          data: [15, 18, 22, 19, 25, 28],
          borderColor: chartColors.primary,
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          borderWidth: 2,
          fill: true,
          yAxisID: 'y'
        },
        {
          label: 'Tasks Completed',
          data: [45, 52, 48, 61, 55, 67],
          borderColor: chartColors.accent,
          backgroundColor: 'rgba(34, 211, 238, 0.1)',
          borderWidth: 2,
          fill: true,
          yAxisID: 'y1'
        }
      ]
    };

    this.activityChartOptions = {
      responsive: true,
      maintainAspectRatio: true,
      interaction: { mode: 'index' as const, intersect: false },
      plugins: {
        legend: { labels: { color: chartColors.label } }
      },
      scales: {
        y: {
          grid: { color: chartColors.grid },
          ticks: { color: chartColors.label },
          title: { display: true, text: 'Meetings', color: chartColors.label }
        },
        y1: {
          position: 'right' as const,
          grid: { display: false },
          ticks: { color: chartColors.label },
          title: { display: true, text: 'Tasks', color: chartColors.label }
        },
        x: {
          grid: { display: false },
          ticks: { color: chartColors.label }
        }
      }
    } as any;
  }

  /**
   * Load all reports
   */
  loadReports(): void {
    this.loading = true;
    
    Promise.all([
      this.reportService.getMeetingFrequency(this.selectedCommittee === 'all' ? undefined : this.selectedCommittee, this.dateRangeStart, this.dateRangeEnd).toPromise(),
      this.reportService.getAttendanceRate(this.selectedCommittee === 'all' ? undefined : this.selectedCommittee, this.dateRangeStart, this.dateRangeEnd).toPromise(),
      this.reportService.getTaskCompletion(this.selectedCommittee === 'all' ? undefined : this.selectedCommittee, this.dateRangeStart, this.dateRangeEnd).toPromise(),
      this.reportService.getMemberActivity(this.selectedCommittee === 'all' ? undefined : this.selectedCommittee, this.dateRangeStart, this.dateRangeEnd).toPromise(),
      this.reportService.getSummaryTable(this.selectedCommittee === 'all' ? undefined : this.selectedCommittee, this.dateRangeStart, this.dateRangeEnd).toPromise()
    ]).then(([meeting, attendance, tasks, activity, summary]) => {
      // Update chart data if API returns different data
      if (meeting) this.meetingChartData = meeting;
      if (attendance) this.attendanceChartData = attendance;
      if (tasks) this.taskChartData = tasks;
      if (activity) this.activityChartData = activity;
      this.summaryData = summary || [];
      
      this.loading = false;
      this.updateCharts();
    }).catch((error) => {
      console.error('Error loading reports:', error);
      this.loading = false;
    });
  }

  /**
   * Update all charts
   */
  private updateCharts(): void {
    if (this.meetingChart) this.meetingChart.update();
    if (this.attendanceChart) this.attendanceChart.update();
    if (this.taskChart) this.taskChart.update();
    if (this.activityChart) this.activityChart.update();
  }

  /**
   * Handle committee filter change
   */
  onCommitteeChange(id: string | 'all'): void {
    this.selectedCommittee = id;
    this.loadReports();
  }

  /**
   * Handle date range change
   */
  onDateChange(): void {
    this.loadReports();
  }

  /**
   * Handle report type change
   */
  onReportTypeChange(type: 'overview' | 'detailed'): void {
    this.reportType = type;
  }

  /**
   * Sort summary table
   */
  sortTable(column: string): void {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }

    this.summaryData.sort((a: any, b: any) => {
      const aVal = a[column];
      const bVal = b[column];
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return this.sortOrder === 'asc' ? comparison : -comparison;
    });
  }

  /**
   * Export to PDF
   */
  exportPDF(): void {
    this.toastr.info('PDF export feature coming soon', 'Export');
  }

  /**
   * Export to Excel
   */
  exportExcel(): void {
    this.toastr.info('Excel export feature coming soon', 'Export');
  }

  /**
   * Get sort indicator
   */
  getSortIndicator(column: string): string {
    if (this.sortBy !== column) return '⇅';
    return this.sortOrder === 'asc' ? '↑' : '↓';
  }
}
