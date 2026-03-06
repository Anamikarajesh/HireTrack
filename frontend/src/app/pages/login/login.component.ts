import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule, MatCardModule, MatInputModule, MatButtonModule, MatTabsModule, MatIconModule, MatSnackBarModule],
    templateUrl: './login.component.html',
    styleUrl: './login.component.css'
})
export class LoginComponent {
    isLogin = true;
    email = '';
    password = '';
    name = '';
    loading = false;
    showPassword = false;

    constructor(
        private authService: AuthService,
        private router: Router,
        private snackBar: MatSnackBar
    ) { }

    toggleMode() {
        this.isLogin = !this.isLogin;
        this.email = '';
        this.password = '';
        this.name = '';
    }

    submit() {
        if (!this.email || !this.password || (!this.isLogin && !this.name)) {
            this.snackBar.open('Please fill all fields', 'Close', { duration: 3000 });
            return;
        }

        this.loading = true;

        if (this.isLogin) {
            this.authService.login(this.email, this.password).subscribe({
                next: () => {
                    this.router.navigate(['/dashboard']);
                    this.snackBar.open('Welcome back!', 'Close', { duration: 2000 });
                },
                error: (err) => {
                    this.loading = false;
                    this.snackBar.open(err.error?.detail || 'Login failed', 'Close', { duration: 3000 });
                }
            });
        } else {
            this.authService.register(this.email, this.password, this.name).subscribe({
                next: () => {
                    // Auto-login after registration
                    this.authService.login(this.email, this.password).subscribe({
                        next: () => {
                            this.router.navigate(['/dashboard']);
                            this.snackBar.open('Account created!', 'Close', { duration: 2000 });
                        },
                        error: () => {
                            this.loading = false;
                            this.isLogin = true;
                            this.snackBar.open('Registered! Please login.', 'Close', { duration: 3000 });
                        }
                    });
                },
                error: (err) => {
                    this.loading = false;
                    this.snackBar.open(err.error?.detail || 'Registration failed', 'Close', { duration: 3000 });
                }
            });
        }
    }
}
