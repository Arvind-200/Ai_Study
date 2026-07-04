import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, Subscription, of } from 'rxjs';
import { catchError, map, debounceTime } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

/**
 * User interface - demonstrates TypeScript interfaces
 */
interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

/**
 * Feedback interface
 */
interface Feedback {
  _id: string;
  userId?: { name: string; email: string };
  type: string;
  subject: string;
  message: string;
  status: string;
  rating: number;
  createdAt: string;
}

/**
 * Stat interface for dashboard
 */
interface Stat {
  label: string;
  value: number;
  icon: string;
  color: string;
}

/**
 * AppComponent - Main admin panel component
 * Demonstrates: Components, Lifecycle Hooks, DI, RxJS, HttpClient,
 * Reactive Forms, Template Forms, Pipes, Directives (*ngIf, *ngFor, *ngSwitch)
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  // API base URL
  private apiUrl = 'http://localhost:5000/api/admin';

  // Demo @Input and @Output properties
  @Input() title = 'AI Study Assistant - Admin Panel';
  @Output() sectionChange = new EventEmitter<string>();

  // Current section - demonstrates *ngSwitch
  currentSection = 'dashboard';

  // Dashboard stats
  stats: Stat[] = [];
  totalStats = 0;

  // Users data
  users: User[] = [];
  filteredUsers: User[] = [];
  selectedUser: User | null = null;

  // Feedback data
  feedbackList: Feedback[] = [];
  filteredFeedback: Feedback[] = [];
  feedbackStats: any[] = [];

  // Notes data
  notes: any[] = [];
  totalNotes = 0;

  // Reactive Form - demonstrates Reactive Forms with validation
  feedbackForm: FormGroup;
  submitted = false;

  // Search observables - demonstrates RxJS
  userSearchTerm = '';
  feedbackSearchTerm = '';

  // Subscriptions - demonstrates OnDestroy cleanup
  private subscriptions: Subscription[] = [];

  // Loading states
  loading = {
    stats: false,
    users: false,
    feedback: false,
    notes: false
  };

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;

  // User detail dialog state - demonstrates Angular Material
  showUserDetail = false;

  constructor(
    private http: HttpClient,     // Dependency Injection
    private fb: FormBuilder,      // Reactive Forms
    private snackBar: MatSnackBar // Material Snackbar
  ) {
    // Initialize Reactive Form with validation
    this.feedbackForm = this.fb.group({
      subject: ['', [Validators.required, Validators.minLength(3)]],
      message: ['', [Validators.required, Validators.minLength(10)]],
      type: ['general', Validators.required],
      rating: [null]
    });
  }

  /**
   * Lifecycle hook - ngOnInit
   * Called when component initializes
   */
  ngOnInit(): void {
    this.loadDashboardStats();
  }

  /**
   * Lifecycle hook - ngOnDestroy
   * Clean up subscriptions
   */
  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  /**
   * Navigate to a section - demonstrates EventEmitter
   */
  navigateTo(section: string): void {
    this.currentSection = section;
    this.sectionChange.emit(section);

    switch (section) {
      case 'dashboard': this.loadDashboardStats(); break;
      case 'users': this.loadUsers(); break;
      case 'feedback': this.loadFeedback(); break;
      case 'notes': this.loadNotes(); break;
    }
  }

  /**
   * Load dashboard statistics - demonstrates HttpClient with RxJS
   */
  loadDashboardStats(): void {
    this.loading.stats = true;
    const sub = this.http.get<any>(`${this.apiUrl}/stats`).pipe(
      catchError(err => {
        this.showToast('Failed to load stats', 'error');
        return of({ totalUsers: 0, totalNotes: 0, totalChats: 0, totalQuizzes: 0, totalFlashcards: 0, totalFeedback: 0 });
      })
    ).subscribe(data => {
      this.stats = [
        { label: 'Total Users', value: data.totalUsers, icon: 'people', color: 'purple' },
        { label: 'Total Notes', value: data.totalNotes, icon: 'description', color: 'green' },
        { label: 'AI Chats', value: data.totalChats, icon: 'chat', color: 'blue' },
        { label: 'Quizzes', value: data.totalQuizzes, icon: 'quiz', color: 'orange' },
        { label: 'Flashcards', value: data.totalFlashcards, icon: 'layers', color: 'purple' },
        { label: 'Feedback', value: data.totalFeedback, icon: 'feedback', color: 'blue' }
      ];
      this.totalStats = data.totalUsers + data.totalNotes + data.totalChats + data.totalQuizzes;
      this.loading.stats = false;
    });
    this.subscriptions.push(sub);
  }

  /**
   * Load users list - demonstrates HttpClient GET
   */
  loadUsers(): void {
    this.loading.users = true;
    const sub = this.http.get<any>(`${this.apiUrl}/users`).pipe(
      catchError(err => {
        this.showToast('Failed to load users', 'error');
        return of({ users: [], total: 0 });
      })
    ).subscribe(data => {
      this.users = data.users;
      this.filteredUsers = data.users;
      this.totalItems = data.total;
      this.loading.users = false;
    });
    this.subscriptions.push(sub);
  }

  /**
   * Filter users by search term - demonstrates *ngFor with filter
   */
  filterUsers(): void {
    this.filteredUsers = this.users.filter(user =>
      user.name.toLowerCase().includes(this.userSearchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(this.userSearchTerm.toLowerCase())
    );
  }

  /**
   * View user details - demonstrates Property Binding and Event Binding
   */
  viewUser(user: User): void {
    this.selectedUser = user;
    this.showUserDetail = true;
  }

  /**
   * Toggle user active status - demonstrates event handling
   */
  toggleUserStatus(user: User): void {
    const sub = this.http.put(`${this.apiUrl}/users/${user._id}/toggle-status`, {}).pipe(
      catchError(err => {
        this.showToast('Failed to toggle status', 'error');
        return of(null);
      })
    ).subscribe(() => {
      user.isActive = !user.isActive;
      this.showToast(`User ${user.isActive ? 'activated' : 'deactivated'}`, 'success');
    });
    this.subscriptions.push(sub);
  }

  /**
   * Delete user - demonstrates HTTP DELETE
   */
  deleteUser(userId: string): void {
    if (!confirm('Delete this user? All data will be permanently removed.')) return;
    const sub = this.http.delete(`${this.apiUrl}/users/${userId}`).pipe(
      catchError(err => {
        this.showToast('Failed to delete user', 'error');
        return of(null);
      })
    ).subscribe(() => {
      this.users = this.users.filter(u => u._id !== userId);
      this.filterUsers();
      this.showToast('User deleted', 'success');
    });
    this.subscriptions.push(sub);
  }

  /**
   * Load feedback list - demonstrates HttpClient with params
   */
  loadFeedback(): void {
    this.loading.feedback = true;
    const sub = this.http.get<any>(`${this.apiUrl}/feedback`).pipe(
      catchError(err => {
        this.showToast('Failed to load feedback', 'error');
        return of({ feedback: [], total: 0, feedbackStats: [] });
      })
    ).subscribe(data => {
      this.feedbackList = data.feedback;
      this.filteredFeedback = data.feedback;
      this.feedbackStats = data.feedbackStats;
      this.loading.feedback = false;
    });
    this.subscriptions.push(sub);
  }

  /**
   * Filter feedback by type/status - demonstrates ngModel two-way binding
   */
  filterFeedback(): void {
    this.filteredFeedback = this.feedbackList;
  }

  /**
   * Update feedback status - demonstrates HTTP PUT
   */
  updateFeedbackStatus(feedback: Feedback, status: string): void {
    const sub = this.http.put(`${this.apiUrl}/feedback/${feedback._id}`, { status }).pipe(
      catchError(err => {
        this.showToast('Failed to update', 'error');
        return of(null);
      })
    ).subscribe(() => {
      feedback.status = status;
      this.showToast(`Feedback marked as ${status}`, 'success');
    });
    this.subscriptions.push(sub);
  }

  /**
   * Load notes list
   */
  loadNotes(): void {
    this.loading.notes = true;
    const sub = this.http.get<any>(`${this.apiUrl}/notes`).pipe(
      catchError(err => {
        this.showToast('Failed to load notes', 'error');
        return of({ notes: [], total: 0 });
      })
    ).subscribe(data => {
      this.notes = data.notes;
      this.totalNotes = data.total;
      this.loading.notes = false;
    });
    this.subscriptions.push(sub);
  }

  /**
   * Submit feedback form - demonstrates Reactive Forms submit
   */
  onSubmitFeedback(): void {
    this.submitted = true;
    if (this.feedbackForm.invalid) return;

    const sub = this.http.post('http://localhost:5000/api/feedback', this.feedbackForm.value).pipe(
      catchError(err => {
        this.showToast('Failed to submit feedback', 'error');
        return of(null);
      })
    ).subscribe(() => {
      this.showToast('Feedback submitted!', 'success');
      this.feedbackForm.reset({ type: 'general', rating: null });
      this.submitted = false;
    });
    this.subscriptions.push(sub);
  }

  /**
   * Show toast notification - demonstrates Angular Material SnackBar as toast
   */
  showToast(message: string, type: 'success' | 'error' | 'info'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: type === 'success' ? ['snackbar-success'] :
                  type === 'error' ? ['snackbar-error'] : []
    });
  }

  /**
   * Get feedback type icon - demonstrates ngClass usage
   */
  getFeedbackIcon(type: string): string {
    const icons: any = {
      bug: 'bug_report',
      feature: 'new_releases',
      improvement: 'trending_up',
      general: 'forum'
    };
    return icons[type] || 'forum';
  }

  /**
   * TrackBy function for *ngFor performance
   */
  trackById(index: number, item: any): string {
    return item._id;
  }
}
