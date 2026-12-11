import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
  standalone: true,
  imports: [CommonModule],
})
export class SidebarComponent implements OnInit, OnDestroy {

  isSidebarOpen = false;

  navItems = [
    { label: 'Dashboard', icon: 'fa-gauge-high',       active: true  },
    { label: 'Consumer Meter Detail', icon: 'fa-gauge-high',       active: false  },
    { label: 'Substation DT Details', icon: 'fa-building-columns', active: false },
    { label: 'Consumer DT Updates',   icon: 'fa-arrows-rotate',    active: false },
  ];

  private escHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.isSidebarOpen = false;
  };

  ngOnInit(): void {
    document.addEventListener('keydown', this.escHandler);
  }

  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.escHandler);
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  setActive(selected: any): void {
    this.navItems.forEach(item => (item.active = false));
    selected.active = true;
    if (window.innerWidth <= 768) {
      this.isSidebarOpen = false;
    }
  }
}
