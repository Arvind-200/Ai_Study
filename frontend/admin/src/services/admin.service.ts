import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { Feedback } from '../models/feedback.model';

/**
 * AdminService - Handles all admin API calls
 * Demonstrates: Services, Dependency Injection, HttpClient, RxJS Observables
 */
@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:5000/api/admin';

  constructor(private http: HttpClient) {}

  /**
   * Get dashboard statistics
   */
  getStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/stats`);
  }

  /**
   * Get all users with optional search, role filter, and pagination
   */
  getUsers(params?: { search?: string; role?: string; page?: number; limit?: number }): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.search) httpParams = httpParams.set('search', params.search);
      if (params.role) httpParams = httpParams.set('role', params.role);
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
    }
    return this.http.get(`${this.apiUrl}/users`, { params: httpParams });
  }

  /**
   * Get single user by ID
   */
  getUser(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/${id}`);
  }

  /**
   * Toggle user active status
   */
  toggleUserStatus(id: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}/toggle-status`, {});
  }

  /**
   * Delete user
   */
  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`);
  }

  /**
   * Get all feedback with optional filters
   */
  getFeedback(params?: { status?: string; type?: string; page?: number }): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.type) httpParams = httpParams.set('type', params.type);
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
    }
    return this.http.get(`${this.apiUrl}/feedback`, { params: httpParams });
  }

  /**
   * Update feedback status
   */
  updateFeedback(id: string, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/feedback/${id}`, { status });
  }

  /**
   * Get all notes
   */
  getNotes(params?: { page?: number; limit?: number }): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
    }
    return this.http.get(`${this.apiUrl}/notes`, { params: httpParams });
  }
}
