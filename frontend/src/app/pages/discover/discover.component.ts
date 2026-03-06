import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DiscoverService, DiscoveredJob } from '../../core/services/discover.service';

@Component({
    selector: 'app-discover',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, MatProgressBarModule, MatSnackBarModule],
    templateUrl: './discover.component.html',
    styleUrl: './discover.component.css'
})
export class DiscoverComponent {
    jobs: DiscoveredJob[] = [];
    loading = false;
    searched = false;

    constructor(
        private discoverService: DiscoverService,
        private snackBar: MatSnackBar
    ) { }

    search() {
        this.loading = true;
        this.searched = true;
        this.discoverService.discoverJobs().subscribe({
            next: (jobs) => { this.jobs = jobs; this.loading = false; },
            error: (err) => {
                this.loading = false;
                this.snackBar.open(err.error?.detail || 'Search failed. Create your profile first.', 'Close', { duration: 4000 });
            }
        });
    }

    saveJob(job: DiscoveredJob) {
        this.discoverService.saveJob(job.id).subscribe({
            next: () => {
                job.dismissed = true;
                this.snackBar.open(`${job.company} saved to tracker!`, '', { duration: 2000 });
            }
        });
    }

    dismissJob(job: DiscoveredJob) {
        this.discoverService.dismissJob(job.id).subscribe({
            next: () => {
                job.dismissed = true;
                this.snackBar.open('Job dismissed', '', { duration: 1500 });
            }
        });
    }

    getScoreColor(score: number): string {
        if (score >= 85) return '#4ade80';
        if (score >= 70) return '#fbbf24';
        return '#818cf8';
    }
}
