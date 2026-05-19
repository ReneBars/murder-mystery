// TypeScript interfaces for the Murder Mystery Game

export interface Suspect {
    id: number;
    name: string;
    role: string;
    alibi: string;
    motive: string;
    evidence: string[];
    personality: string;
}

export interface Victim {
    name: string;
    role: string;
    cause_of_death: string;
    location: string;
    time_of_death: string;
    last_seen: string;
}

export interface Location {
    id: number;
    name: string;
    description: string;
    evidence: string[];
    accessible_by: number[];
}

export interface MurderWeapon {
    name: string;
    description: string;
    source: string;
    method: string;
}

export interface GameIntro {
    title: string;
    description: string;
    victim: Victim;
    setting: string;
}

export interface Solution {
    murderer: Suspect;
    weapon: MurderWeapon;
    motive: string;
    method: string;
}

export interface PlayerProgress {
    interviewed_suspects: number[];
    searched_locations: number[];
    discovered_evidence: string[];
    accusations_made: number;
    game_solved: boolean;
}

export interface InterviewResponse {
    suspect: Suspect;
    response: string;
    evidence_revealed: boolean;
}

export interface SearchResponse {
    location: Location;
    evidence_found: string[];
    search_complete: boolean;
}

export interface AccusationResponse {
    correct: boolean;
    message: string;
    attempts: number;
    solution?: Solution;
    hint?: string;
}

export interface APIResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

// Game state management
export class MysteryGameState {
    private suspects: Suspect[] = [];
    private locations: Location[] = [];
    private progress: PlayerProgress = {
        interviewed_suspects: [],
        searched_locations: [],
        discovered_evidence: [],
        accusations_made: 0,
        game_solved: false
    };
    
    constructor() {
        this.loadGameData();
    }
    
    private async loadGameData(): Promise<void> {
        try {
            const [suspectsResponse, locationsResponse] = await Promise.all([
                fetch('/api/suspects'),
                fetch('/api/locations')
            ]);
            
            this.suspects = await suspectsResponse.json();
            this.locations = await locationsResponse.json();
        } catch (error) {
            console.error('Failed to load game data:', error);
        }
    }
    
    public getSuspects(): Suspect[] {
        return this.suspects;
    }
    
    public getLocations(): Location[] {
        return this.locations;
    }
    
    public getProgress(): PlayerProgress {
        return this.progress;
    }
    
    public async interviewSuspect(suspectId: number): Promise<InterviewResponse> {
        const response = await fetch(`/api/interview/${suspectId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const result = await response.json();
        
        if (!this.progress.interviewed_suspects.includes(suspectId)) {
            this.progress.interviewed_suspects.push(suspectId);
        }
        
        return result;
    }
    
    public async searchLocation(locationId: number): Promise<SearchResponse> {
        const response = await fetch(`/api/search/${locationId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const result = await response.json();
        
        if (!this.progress.searched_locations.includes(locationId)) {
            this.progress.searched_locations.push(locationId);
            this.progress.discovered_evidence.push(...result.evidence_found);
        }
        
        return result;
    }
    
    public async makeAccusation(suspectId: number): Promise<AccusationResponse> {
        const response = await fetch(`/api/accuse/${suspectId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const result = await response.json();
        this.progress.accusations_made++;
        
        if (result.correct) {
            this.progress.game_solved = true;
        }
        
        return result;
    }
    
    public async resetGame(): Promise<void> {
        await fetch('/api/reset', { method: 'POST' });
        this.progress = {
            interviewed_suspects: [],
            searched_locations: [],
            discovered_evidence: [],
            accusations_made: 0,
            game_solved: false
        };
    }
}