import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProfileService, ProfileCreate } from '../../core/services/profile.service';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, FormsModule, MatCardModule, MatIconModule, MatButtonModule,
        MatInputModule, MatChipsModule, MatSelectModule, MatSnackBarModule],
    templateUrl: './profile.component.html',
    styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
    profile: ProfileCreate = {
        skills: [],
        preferred_roles: [],
        experience_level: 'entry',
        locations: [],
        min_salary: undefined,
        resume_summary: ''
    };

    newSkill = '';
    newRole = '';
    newLocation = '';
    loading = true;
    saving = false;

    constructor(
        private profileService: ProfileService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit() {
        this.profileService.getProfile().subscribe({
            next: (p) => {
                this.profile = {
                    skills: p.skills || [],
                    preferred_roles: p.preferred_roles || [],
                    experience_level: p.experience_level || 'entry',
                    locations: p.locations || [],
                    min_salary: p.min_salary,
                    resume_summary: p.resume_summary || ''
                };
                this.loading = false;
            },
            error: () => this.loading = false
        });
    }

    addItem(list: string[], input: string, field: 'newSkill' | 'newRole' | 'newLocation') {
        const trimmed = input.trim();
        if (trimmed && !list.includes(trimmed)) {
            list.push(trimmed);
            this[field] = '';
        }
    }

    removeItem(list: string[], item: string) {
        const idx = list.indexOf(item);
        if (idx >= 0) list.splice(idx, 1);
    }

    save() {
        this.saving = true;
        this.profileService.saveProfile(this.profile).subscribe({
            next: () => {
                this.saving = false;
                this.snackBar.open('Profile saved!', '', { duration: 2000 });
            },
            error: () => {
                this.saving = false;
                this.snackBar.open('Failed to save', 'Close', { duration: 3000 });
            }
        });
    }
}
