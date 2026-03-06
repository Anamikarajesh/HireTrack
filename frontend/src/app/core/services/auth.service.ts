import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';

export interface User {
    id: number;
    email: string;
    name: string;
    created_at?: string;
}

export interface AuthToken {
    access_token: string;
    token_type: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private apiUrl = environment.apiUrl;
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient, private router: Router) {
        // Check if token exists on startup
        if (this.getToken()) {
            this.loadCurrentUser();
        }
    }

    register(email: string, password: string, name: string): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}/auth/register`, { email, password, name });
    }

    login(email: string, password: string): Observable<AuthToken> {
        return this.http.post<AuthToken>(`${this.apiUrl}/auth/login`, { email, password }).pipe(
            tap(res => {
                localStorage.setItem('hiretrack_token', res.access_token);
                this.loadCurrentUser();
            })
        );
    }

    loadCurrentUser(): void {
        this.http.get<User>(`${this.apiUrl}/auth/me`).subscribe({
            next: user => this.currentUserSubject.next(user),
            error: () => this.logout()
        });
    }

    logout(): void {
        localStorage.removeItem('hiretrack_token');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('hiretrack_token');
    }

    isLoggedIn(): boolean {
        return !!this.getToken();
    }
}
