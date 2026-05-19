from flask import Flask, jsonify, request, render_template
from flask_cors import CORS
import json
import random
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Game data structure
class MurderMystery:
    def __init__(self):
        self.suspects = [
            {
                "id": 1,
                "name": "Victoria Sterling",
                "role": "Museum Director",
                "alibi": "Claims to have been in her office reviewing security footage",
                "motive": "The victim threatened to expose her embezzlement",
                "evidence": ["Financial records show missing funds", "Key to victim's office"],
                "personality": "Calculating and composed under pressure"
            },
            {
                "id": 2,
                "name": "Dr. Marcus Webb",
                "role": "Art Historian",
                "alibi": "Says he was cataloging artifacts in the basement",
                "motive": "Professional jealousy over a recent publication",
                "evidence": ["Threatening emails found", "Poison expertise"],
                "personality": "Intellectual but bitter about career failures"
            },
            {
                "id": 3,
                "name": "Elena Rodriguez",
                "role": "Security Guard",
                "alibi": "On patrol rounds during the incident",
                "motive": "Victim discovered her side business selling replicas",
                "evidence": ["Access to all areas", "Replica artifacts in locker"],
                "personality": "Loyal but desperate for money"
            },
            {
                "id": 4,
                "name": "James Mitchell",
                "role": "Night Janitor",
                "alibi": "Cleaning the east wing galleries",
                "motive": "Victim got him fired from previous job",
                "evidence": ["Cleaning chemicals", "Previous employment dispute"],
                "personality": "Quiet and holds grudges"
            }
        ]
        
        self.victim = {
            "name": "Professor Catherine Hayes",
            "role": "Guest Curator",
            "cause_of_death": "Poisoned with rare plant extract",
            "location": "Private office in the museum",
            "time_of_death": "10:30 PM",
            "last_seen": "Arguing with someone in the corridor at 10:15 PM"
        }
        
        self.locations = [
            {
                "id": 1,
                "name": "Director's Office",
                "description": "Luxurious office with surveillance monitors",
                "evidence": ["Financial documents", "Security footage gaps"],
                "accessible_by": [1, 3]
            },
            {
                "id": 2,
                "name": "Basement Archives",
                "description": "Dimly lit storage area with ancient artifacts",
                "evidence": ["Research notes", "Disturbed dust patterns"],
                "accessible_by": [2, 4]
            },
            {
                "id": 3,
                "name": "Security Office",
                "description": "Monitor room with building access controls",
                "evidence": ["Badge access logs", "Replica artifacts"],
                "accessible_by": [3]
            },
            {
                "id": 4,
                "name": "Supply Closet",
                "description": "Janitor's storage with cleaning supplies",
                "evidence": ["Poisonous cleaning chemicals", "Work schedule"],
                "accessible_by": [4]
            }
        ]
        
        self.murder_weapon = {
            "name": "Rare Oleander Extract",
            "description": "Highly concentrated poison from oleander plants",
            "source": "Botanical research lab",
            "method": "Mixed into victim's evening tea"
        }
        
        # Set the murderer (Dr. Marcus Webb - has poison expertise and motive)
        self.murderer_id = 2
        self.solution = {
            "murderer": self.suspects[1],
            "weapon": self.murder_weapon,
            "motive": "Professional jealousy and threatened reputation",
            "method": "Poisoned the victim's tea during their meeting"
        }
        
        self.player_progress = {
            "interviewed_suspects": [],
            "searched_locations": [],
            "discovered_evidence": [],
            "accusations_made": 0,
            "game_solved": False
        }

# Initialize game instance
game = MurderMystery()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/game-intro', methods=['GET'])
def get_intro():
    return jsonify({
        "title": "Murder at the Metropolitan Museum",
        "description": "A renowned guest curator has been found dead in her office. As the lead detective, you must interview suspects, search locations, and solve the mystery.",
        "victim": game.victim,
        "setting": "Metropolitan Museum of Art, after closing hours"
    })

@app.route('/api/suspects', methods=['GET'])
def get_suspects():
    return jsonify(game.suspects)

@app.route('/api/locations', methods=['GET'])
def get_locations():
    return jsonify(game.locations)

@app.route('/api/interview/<int:suspect_id>', methods=['POST'])
def interview_suspect(suspect_id):
    suspect = next((s for s in game.suspects if s["id"] == suspect_id), None)
    if not suspect:
        return jsonify({"error": "Suspect not found"}), 404
    
    if suspect_id not in game.player_progress["interviewed_suspects"]:
        game.player_progress["interviewed_suspects"].append(suspect_id)
    
    # Generate dynamic responses based on previous interviews
    responses = {
        1: "I was in my office all evening. The security footage will confirm it... well, if the system wasn't having issues.",
        2: "I was deep in research in the basement. Catherine and I had our differences, but murder? That's absurd.",
        3: "I was doing my rounds. Part of my job is knowing everything that happens here.",
        4: "I keep to myself and do my work. People like Catherine never noticed people like me."
    }
    
    return jsonify({
        "suspect": suspect,
        "response": responses.get(suspect_id, "No response available"),
        "evidence_revealed": len(game.player_progress["interviewed_suspects"]) > 2
    })

@app.route('/api/search/<int:location_id>', methods=['POST'])
def search_location(location_id):
    location = next((l for l in game.locations if l["id"] == location_id), None)
    if not location:
        return jsonify({"error": "Location not found"}), 404
    
    if location_id not in game.player_progress["searched_locations"]:
        game.player_progress["searched_locations"].append(location_id)
        game.player_progress["discovered_evidence"].extend(location["evidence"])
    
    return jsonify({
        "location": location,
        "evidence_found": location["evidence"],
        "search_complete": True
    })

@app.route('/api/accuse/<int:suspect_id>', methods=['POST'])
def make_accusation(suspect_id):
    game.player_progress["accusations_made"] += 1
    
    if suspect_id == game.murderer_id:
        game.player_progress["game_solved"] = True
        return jsonify({
            "correct": True,
            "message": "Congratulations! You've solved the mystery!",
            "solution": game.solution,
            "attempts": game.player_progress["accusations_made"]
        })
    else:
        wrong_suspect = next((s for s in game.suspects if s["id"] == suspect_id), None)
        return jsonify({
            "correct": False,
            "message": f"Incorrect! {wrong_suspect['name']} has a solid alibi.",
            "attempts": game.player_progress["accusations_made"],
            "hint": "Look more carefully at who had access to poison and the expertise to use it."
        })

@app.route('/api/progress', methods=['GET'])
def get_progress():
    return jsonify(game.player_progress)

@app.route('/api/reset', methods=['POST'])
def reset_game():
    game.player_progress = {
        "interviewed_suspects": [],
        "searched_locations": [],
        "discovered_evidence": [],
        "accusations_made": 0,
        "game_solved": False
    }
    return jsonify({"message": "Game reset successfully"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)