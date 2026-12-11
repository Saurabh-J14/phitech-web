import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type NavPage = 'consumer-meter' | 'substation-dt' | 'consumer-dt';

@Injectable({ providedIn: 'root' })
export class NavService {
  // Sidebar jab bhi koi item click kare, yeh subject update hoga
  private activePage$ = new BehaviorSubject<NavPage>('consumer-meter');

  // Dashboard yahan subscribe karega
  activePage = this.activePage$.asObservable();

  setPage(page: NavPage): void {
    this.activePage$.next(page);
  }
}
