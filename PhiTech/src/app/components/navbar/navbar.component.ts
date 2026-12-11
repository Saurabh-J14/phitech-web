// import { Component, Output, EventEmitter } from '@angular/core';
// import { CommonModule } from '@angular/common';

// @Component({
//   selector: 'app-navbar',
//   templateUrl: './navbar.component.html',
//   styleUrls: ['./navbar.component.css'],
//   standalone: true,
//   imports: [CommonModule],
// })
// export class NavbarComponent {
//   @Output() sidebarToggle = new EventEmitter<void>();

//   onToggleSidebar(): void {
//     this.sidebarToggle.emit();
    
//   }
// }
import { Component, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  standalone: true,
  imports: [CommonModule],
})
export class NavbarComponent {

  @Output() sidebarToggle = new EventEmitter<void>();

  // 🔥 Dropdown state
  isDropdownOpen: boolean = false;

  onToggleSidebar(): void {
    this.sidebarToggle.emit();
  }

  // 🔥 Toggle dropdown
  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  // 🔥 Logout function
  logout(): void {
    alert('Logout clicked 🔥');

    // 👉 future me:
    // localStorage.removeItem('token');
    // this.router.navigate(['/login']);
  }

  // 🔥 Outside click pe close
  @HostListener('document:click', ['$event'])
  closeDropdown(event: any) {
    if (!event.target.closest('.profile-wrap')) {
      this.isDropdownOpen = false;
    }
  }

}