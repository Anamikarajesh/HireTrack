import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { StatsService, Stats } from '../../core/services/stats.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, AfterViewInit {
    stats: Stats | null = null;
    loading = true;

    @ViewChild('statusChart') statusChartRef!: ElementRef<HTMLCanvasElement>;
    @ViewChild('sourceChart') sourceChartRef!: ElementRef<HTMLCanvasElement>;

    constructor(private statsService: StatsService) { }

    ngOnInit() {
        this.loadStats();
    }

    ngAfterViewInit() { }

    loadStats() {
        this.statsService.getStats().subscribe({
            next: (stats) => {
                this.stats = stats;
                this.loading = false;
                setTimeout(() => this.renderCharts(), 100);
            },
            error: () => this.loading = false
        });
    }

    renderCharts() {
        if (!this.stats) return;

        // Status pie chart
        if (this.statusChartRef) {
            const labels = Object.keys(this.stats.status_breakdown);
            const data = Object.values(this.stats.status_breakdown);
            const colors = ['#818cf8', '#6366f1', '#a78bfa', '#c084fc', '#f87171'];

            new Chart(this.statusChartRef.nativeElement, {
                type: 'doughnut',
                data: {
                    labels: labels.map(l => l.charAt(0).toUpperCase() + l.slice(1)),
                    datasets: [{ data, backgroundColor: colors, borderWidth: 0 }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'bottom', labels: { color: '#ccc', padding: 16 } }
                    },
                    cutout: '65%'
                }
            });
        }

        // Source bar chart
        if (this.sourceChartRef) {
            const labels = Object.keys(this.stats.source_breakdown);
            const data = Object.values(this.stats.source_breakdown);

            new Chart(this.sourceChartRef.nativeElement, {
                type: 'bar',
                data: {
                    labels: labels.map(l => l.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())),
                    datasets: [{
                        data,
                        backgroundColor: 'rgba(129, 140, 248, 0.6)',
                        borderColor: '#818cf8',
                        borderWidth: 1,
                        borderRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { ticks: { color: '#999' }, grid: { display: false } },
                        y: { ticks: { color: '#999', stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.05)' } }
                    }
                }
            });
        }
    }

    getDaysUntil(deadline: string): number {
        const diff = new Date(deadline).getTime() - new Date().getTime();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    getUrgencyClass(deadline: string): string {
        const days = this.getDaysUntil(deadline);
        if (days <= 2) return 'urgent';
        if (days <= 7) return 'warning';
        return 'normal';
    }
}
