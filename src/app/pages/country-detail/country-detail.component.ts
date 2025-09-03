import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';
import { Olympic } from 'src/app/core/models/Olympic';
import { OlympicService } from 'src/app/core/services/olympic.service';

@Component({
	selector: 'app-country-detail',
	templateUrl: './country-detail.component.html',
	styleUrls: ['./country-detail.component.scss']
})
export class CountryDetailComponent implements OnInit, OnDestroy {
	public country$: Observable<Olympic | null>;
	public loading = true;
	public error = false;
	public id: number | null = null;
	public chartOptions: any = {};
	private destroy$ = new Subject<void>();
	private currentCountry: Olympic | null = null;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private olympicService: OlympicService
	) {
		this.country$ = new Observable();
	}

	ngOnInit(): void {
		// Reset state when component initializes
		this.loading = true;
		this.error = false;
		this.currentCountry = null;

		this.country$ = this.route.params.pipe(
			switchMap(params => {
				this.id = +params['id'];
				return this.olympicService.getCountryById(this.id);
			}),
			takeUntil(this.destroy$)
		);

		this.country$.subscribe({
			next: (country) => {
				this.loading = false;
				if (!country) {
					this.error = true;
					this.currentCountry = null;
				} else {
					this.currentCountry = country;
					this.error = false;
					// Create CanvasJS chart options
					this.createChartOptions(country);
				}
			},
			error: () => {
				this.loading = false;
				this.error = true;
				this.currentCountry = null;
			}
		});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	goBack(): void {
		this.router.navigate(['/']);
	}

	getTotalMedals(country: Olympic): number {
		return country.participations.reduce((total, participation) => total + participation.medalsCount, 0);
	}

	getTotalAthletes(country: Olympic): number {
		return country.participations.reduce((total, participation) => total + participation.athleteCount, 0);
	}

	private createChartOptions(country: Olympic): void {
		const participations = [...country.participations].sort((a, b) => a.year - b.year);
		const dataPoints = participations.map(p => ({
			x: p.year,
			y: p.medalsCount,
			label: p.year.toString()
		}));

		this.chartOptions = {
			animationEnabled: true,
			title: {
				text: `${country.country} - Medals Over Time`,
				fontSize: 20,
				fontColor: "#04838F"
			},
			axisX: {
				title: "Dates",
				titleFontSize: 16,
				titleFontColor: "#333",
				titleFontWeight: "bold",
				gridColor: "#e0e0e0",
				labelFontSize: 12,
				labelFontColor: "#666"
			},
			axisY: {
				title: "Medals",
				titleFontSize: 16,
				titleFontColor: "#333",
				titleFontWeight: "bold",
				gridColor: "#e0e0e0",
				labelFontSize: 12,
				labelFontColor: "#666",
				minimum: Math.min(...participations.map(p => p.medalsCount)) - 5
			},
			data: [{
				// type: "line",
				type: "splineArea",
				color: "#04838F",
				fillOpacity: 0.2,
				lineColor: "#04838F",
				lineThickness: 3,
				markerType: "circle",
				markerSize: 8,
				markerColor: "#04838F",
				markerBorderColor: "#ffffff",
				markerBorderThickness: 2,
				dataPoints: dataPoints,
				toolTipContent: `
					<span style='color:#fff; font-weight:bold; text-align: center;'>
						{label}
					</span> 
					<br/>
					<span style='color:#fff; font-weight:bold; text-align: center;'>
						Medals: <b>{y}</b>
					</span>
					`
			}],
			theme: "light2",
			backgroundColor: "transparent",
			legend: {
				fontSize: 14,
				fontColor: "#333"
			},
			toolTip: {
				enabled: true,
				backgroundColor: "#04838F",
				titleFontColor: "#ffffff",
				contentFontColor: "#ffffff",
				cornerRadius: 2,
			},
			interactionEnabled: true,
			highlightEnabled: true,
			highlightColor: "#FFD700",
			highlightThickness: 2
		};
	}
}
