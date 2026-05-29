'use strict';

const grid = document.querySelector(".grid");
const statusText = document.querySelector(".statusText");

grid.style.gridTemplateColumns = `repeat(${20}, 20px)`;

// 2D grid data
let cells = [];
let startCell;
let goalCell;
let cancelSearch = false;

document.getElementById("generatebtn").addEventListener("click", () => {
    generateGrid();
    statusText.textContent = "Grid Ready";
    cancelSearch = true;   
});

document.getElementById("aStarbtn").addEventListener("click", () => {
	if( startCell && goalCell){
		aStar(startCell, goalCell);
		statusText.textContent = "Searching...";
	} else
		console.log("grid not generated!")
});

document.getElementById("clearbtn").addEventListener("click", () => {
    grid.innerHTML = ""; 
    cells = [];
    startCell = null;
    goalCell = null;
    cancelSearch = true;
    statusText.textContent = "A* Navigation Simulation • 20 × 20 Grid" 
});

function generateGrid() {

	// Clear old DOM cells
	grid.innerHTML = "";

	// Clear old JS grid data
	cells = [];

	for (let i = 0; i < 20; i++) {

		// Create row
		cells[i] = [];

		for (let j = 0; j < 20; j++) {

			// Create JS cell object
			let cell = {
				type: "", 
				gCost: Infinity,
				hCost: 0,
				fCost: Infinity,
				parent: null

			}

			// Random obstacle generation
			let obstacleProb = Math.floor(Math.random() * 4) + 1;
			if ( i === 0 && j === 0){
				cell.type = "start";
				startCell = cell;
			}
			else if ( i === 19 && j === 19){
				cell.type = "goal";
				goalCell = cell;
			}
			else if (obstacleProb === 1){
				cell.type = "obstacle";
			} else {
				cell.type = "path";
			}

			// Store object in 2D array
			cells[i][j] = cell;
			

			// Create visual DOM element
			let cellElement = document.createElement("div");

			// Base cell class
			cellElement.classList.add("cellElement");

			cellElement.classList.add(cell.type);
			cell.htmlElement = cellElement;
			cell.row = i;
			cell.column = j;

			// Add cell to grid
			grid.appendChild(cellElement);
		}
	}
}


function getNeighbors(currentCell) {

	let neighbors = [];

	let row = currentCell.row;
	let col = currentCell.column;

	// Up
	if (row - 1 >= 0) {
		neighbors.push(cells[row - 1][col]);
	}

	// Down
	if (row + 1 < cells.length) {
		neighbors.push(cells[row + 1][col]);
	}

	// Left
	if (col - 1 >= 0) {
		neighbors.push(cells[row][col - 1]);
	}

	// Right
	if (col + 1 < cells[0].length) {
		neighbors.push(cells[row][col + 1]);
	}

	return neighbors;
}

function heuristicValue(currentCell, goalCell){
	return Math.abs(currentCell.row - goalCell.row) + Math.abs(currentCell.column - goalCell.column)
}

function findLowestFCost(openSet){
	let bestCell = openSet[0];
	for (let i = 0; i < openSet.length; i++){
		if(openSet[i].fCost < bestCell.fCost){
			bestCell = openSet[i];
		}	
	}
	return bestCell;
}

function sleep(ms) {
	return new Promise(resolve => {
		setTimeout(resolve, ms);
	});
}

function resetSearch(){
	
	for( let i= 0; i < cells.length; i++){
		
		for( let j = 0; j < cells[i].length; j++){
			let cell = cells[i][j];
			cell.gCost = Infinity;
			cell.hCost = 0;
			cell.fCost = Infinity;
			cell.parent = null; 
			cell.htmlElement.classList.remove("visited");
			cell.htmlElement.classList.remove("current");
			cell.htmlElement.classList.remove("shortestPath");
		}
	}
	
}

async function aStar(start, goal){
	resetSearch();
	//intializing startCell
	start.gCost = 0;
	start.hCost = heuristicValue(start, goal);
	start.fCost = start.gCost + start.hCost;

	let openSet = [start];
	let closedSet = [];
	cancelSearch = false;

	while( openSet.length > 0){
		if (cancelSearch === true){
			return;
		}
		let current = findLowestFCost(openSet);
		if(current.type !== "start" && current.type !== "goal"){
			current.htmlElement.classList.add("current");
			await sleep(20);	
		}
		
		//check of goal is reached
		if (current === goal){
			let temp = current;
			statusText.textContent = "Shortest Path Found!";
			while(temp.parent !== null){
				if(temp.type !== "start" && temp.type !== "goal"){
				temp.htmlElement.classList.add("shortestPath")
				await sleep(5);
				}
				temp = temp.parent;
			}
			return;
		}
		
		closedSet.push(current);
		openSet.splice(openSet.indexOf(current), 1);


		if(current.type !== "start" && current.type !== "goal"){
			current.htmlElement.classList.remove("current");
			current.htmlElement.classList.add("visited");
		}  	

		let neighbors = getNeighbors(current);
		for (let neighbor of neighbors){
			if ( neighbor.type === "obstacle"){
				continue;
			}
			if ( closedSet.includes(neighbor)){
				continue;
			}
			let tempG = current.gCost + 1;
			if( tempG < neighbor.gCost){
				neighbor.gCost = tempG;
				neighbor.parent = current;
				neighbor.hCost = heuristicValue(neighbor, goal);
				neighbor.fCost = neighbor.gCost + neighbor.hCost ;
				if (!openSet.includes(neighbor)) {
					openSet.push(neighbor);
				}
			}
		}


	}

	statusText.textContent = "No Valid Path";
}
