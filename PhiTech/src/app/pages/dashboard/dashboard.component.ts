import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  standalone: true,
  imports: [CommonModule],
})
export class DashboardComponent {
  today = new Date();

  stats = [
    { label: 'Total Consumers',   value: '12,480', icon: 'fa-users',        color: '#6c63ff', change: '+8.2%'  },
    { label: 'Active Meters',     value: '9,342',  icon: 'fa-gauge-high',   color: '#22c55e', change: '+3.1%'  },
    { label: 'DT Substations',    value: '284',    icon: 'fa-tower-cell',   color: '#f59e0b', change: '+1.4%'  },
    { label: 'Pending Updates',   value: '57',     icon: 'fa-clock-rotate-left', color: '#ef4444', change: '-12.5%' },
  ];

  recentActivity = [
    { consumer: 'C-10482', type: 'Meter Reading',    status: 'Completed', time: '2 min ago',   statusClass: 'success' },
    { consumer: 'C-20391', type: 'DT Update',        status: 'Pending',   time: '15 min ago',  statusClass: 'warning' },
    { consumer: 'C-30847', type: 'New Connection',   status: 'Completed', time: '1 hr ago',    statusClass: 'success' },
    { consumer: 'C-40123', type: 'Substation Check', status: 'Failed',    time: '3 hr ago',    statusClass: 'danger'  },
    { consumer: 'C-50291', type: 'Meter Reading',    status: 'Completed', time: '5 hr ago',    statusClass: 'success' },
  ];
}
