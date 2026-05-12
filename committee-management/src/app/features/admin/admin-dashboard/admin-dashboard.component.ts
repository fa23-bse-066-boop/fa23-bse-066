import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

interface StatCard {
  label: string;
  value: string | number;
  change: string;
  changeType: 'up' | 'down' | 'neutral';
  icon: string;
  color: string;
}

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
,
  standalone: false
})
export class AdminDashboardComponent implements OnInit {
  greeting = '';
  stats: StatCard[] = [
    { label: 'Total Committees', value: 24, change: '+2 this month',  changeType: 'up',     icon: 'layers',   color: '#6366f1' },
    { label: 'Active Members',   value: 186, change: '+12 this week', changeType: 'up',     icon: 'users',    color: '#22d3ee' },
    { label: 'Meetings Held',    value: 47,  change: '+8 vs last mo', changeType: 'up',     icon: 'calendar', color: '#10b981' },
    { label: 'Pending Tasks',    value: 31,  change: '-5 resolved',   changeType: 'down',   icon: 'tasks',    color: '#f59e0b' }
  ];

  recentActivities = [
    { type: 'meeting', text: 'Finance Committee meeting scheduled', time: '2 hrs ago',   icon: '📅' },
    { type: 'member',  text: 'Dr. Ayesha Khan joined HR Committee', time: '4 hrs ago',   icon: '👤' },
    { type: 'task',    text: 'Annual Report task marked complete',  time: '6 hrs ago',   icon: '✅' },
    { type: 'committee', text: 'Ethics Committee activated',        time: '1 day ago',   icon: '🏛️' },
    { type: 'report',  text: 'Q3 performance report generated',    time: '2 days ago',  icon: '📊' }
  ];

  upcomingMeetings = [
    { committee: 'Finance Committee',  date: 'Tomorrow, 10:00 AM',    attendees: 8,  status: 'confirmed' },
    { committee: 'HR Committee',       date: 'Dec 28, 2:00 PM',       attendees: 5,  status: 'pending' },
    { committee: 'Technical Board',    date: 'Jan 2, 11:00 AM',       attendees: 12, status: 'confirmed' },
    { committee: 'Ethics Committee',   date: 'Jan 5, 3:30 PM',        attendees: 6,  status: 'pending' }
  ];

  chartData = {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [{
      label: 'Meetings Held',
      data: [8, 12, 7, 15, 11, 14],
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99,102,241,0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#6366f1',
      pointRadius: 4
    }]
  };

  chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
    }
  };

  constructor(public authService: AuthService) {}

  ngOnInit(): void {
    const hour = new Date().getHours();
    this.greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  }
}
