'use strict';

const grid = document.querySelector(".grid");
const statusText = document.querySelector(".statusText");
const gridSizeText = document.getElementById("gridSizeText");
const pathLengthText = document.getElementById("pathLengthText");
const visitedCellsText = document.getElementById("visitedCellsText");
const algorithmStatus = document.getElementById('Algorithm-status');
const obstaclebtn = document.getElementById('obstaclebtn');
const erasebtn = document.getElementById("erasebtn");
const startbtn = document.getElementById('startbtn');
const goalbtn = document.getElementById("goalbtn");
const widthInput = document.getElementById("gridWidth");
const heightInput = document.getElementById("gridHeight");


let cells = [];
let startCell = null;
let goalCell = null;
let width;
let height;
let cancelSearch = false;
let isDrawing = false;
let isErasing = false;
let selectedTool = "";
const Tools = {
	obstacle: "obstacle",
	erase: "path",
	start: "start",
	goal: "goal"
};


obstaclebtn.addEventListener("click", () => {
	selectedTool = "obstacle";
	console.log(selectedTool);
});
erasebtn.addEventListener("click", () => {
	selectedTool = "path";
	console.log(selectedTool);
});
startbtn.addEventListener("click", ()  => {
	selectedTool = "start";
});
goalbtn.addEventListener("click", () => {
	selectedTool = "goal";
}); 



document.getElementById("randomModebtn").addEventListener("click", () => {
    let width = Number(widthInput.value);
    let height = Number(heightInput.value);

    if (
        Number.isNaN(width) ||
        Number.isNaN(height)
    ){
        alert("Please enter valid numbers.");
        return;
    }

    if (
        width < 5 ||
        width > 100 ||
        height < 5 ||
        height > 100
    ){
        alert("Grid size must be between 5 and 100.");
        return;
    }

    generateGrid(height, width);

    generateRandomObstacles(height,width);
    statusText.textContent = "Grid Ready";
    gridSizeText.textContent = "20 x 20";
    algorithmStatus.textContent = "Ready";
    visitedCellsText.textContent = "--";
    pathLengthText.textContent = "--";
    document.querySelector(".dynamic-mode").classList.add("hidden");
    document.querySelector(".random-mode").classList.remove("hidden");
    document.querySelector(".hiddenToolbar").classList.add("hidden");
	document.querySelector(".hiddenToolbar").classList.remove("toolbar");
    cancelSearch = true;   
});

document.getElementById("aStarbtn").addEventListener("click", () => {
	if( startCell && goalCell){
		aStar(startCell, goalCell);
		statusText.textContent = "Searching...";
		algorithmStatus.textContent = "Searching...";
		visitedCellsText.textContent = "--";
    	pathLengthText.textContent = "--";

	} else
		console.log("grid not generated!")
});

document.getElementById("dynamicModebtn").addEventListener("click", () => {
   	width = Number(widthInput.value);
    height = Number(heightInput.value);

    if (
        Number.isNaN(width) ||
        Number.isNaN(height)
    ){
        alert("Please enter valid numbers.");
        return;
    }

    if (
        width < 5 ||
        width > 100 ||
        height < 5 ||
        height > 100
    ){
        alert("Grid size must be between 5 and 100.");
        return;
    }

    generateGrid(height, width);
	document.querySelector(".hiddenToolbar").classList.remove("hidden");
	document.querySelector(".hiddenToolbar").classList.add("toolbar");
	visitedCellsText.textContent = "--";
    pathLengthText.textContent = "--";
    algorithmStatus.textContent = "Create Grid";
    statusText.textContent = "Create Grid...";
    gridSizeText.textContent = `${height} x ${width}`;
});

document.getElementById("clearbtn").addEventListener("click", () => {
    grid.innerHTML = ""; 
    cells = [];
    document.querySelector(".hiddenToolbar").classList.add("hidden");
	document.querySelector(".hiddenToolbar").classList.remove("toolbar");
	height = 20;
	width = 20;
	widthInput.value = width;
	heightInput.value = height; 
    startCell = null;
    goalCell = null;
    cancelSearch = true;
    statusText.textContent = "A* Navigation Simulation " 
    algorithmStatus.textContent = "--";
    gridSizeText.textContent = "--";
    visitedCellsText.textContent = "--";
    pathLengthText.textContent = "--";

});

algorithmStatus.textContent = "--";



function generateGrid(width, height) {

	// Clear old DOM cells
	grid.innerHTML = "";

	// Clear old JS grid data
	cells = [];

	for (let i = 0; i < height; i++) {

		// Create row
		cells[i] = [];

		for (let j = 0; j < width; j++) {

			// Create JS cell object
			let cell = {
				type: "path", 
				gCost: Infinity,
				hCost: 0,
				fCost: Infinity,
				parent: null

			}

			// Store object in 2D array
			cells[i][j] = cell;
			

			// Create visual DOM element
			let cellElement = document.createElement("div");

			// Base cell class
			cellElement.classList.add("cellElement");

			cell.htmlElement = cellElement;
			cell.row = i;
			cell.column = j;
			cell.htmlElement.addEventListener("mousedown", () => {
				isDrawing = true;
			});

			cell.htmlElement.addEventListener("mouseup", () => {
				isDrawing = false;
			});
			
			cell.htmlElement.addEventListener("mouseenter", () => {
				if(isDrawing && selectedTool === Tools.obstacle){		
					cell.type = "obstacle";
					cell.htmlElement.classList.add("obstacle");
					cell.htmlElement.classList.remove("path");
					cell.htmlElement.classList.remove("start");
					cell.htmlElement.classList.remove("goal");					
				} else if(isDrawing && selectedTool === Tools.erase){		
					cell.type = "path";
					cell.htmlElement.classList.add("path");
					cell.htmlElement.classList.remove("obstacle");
					cell.htmlElement.classList.remove("start");
					cell.htmlElement.classList.remove("goal");
				}	
			});

			cell.htmlElement.addEventListener("click", () => {
				if(selectedTool === Tools.obstacle){
					cell.htmlElement.classList.remove("path");
					cell.htmlElement.classList.remove("start");
					cell.htmlElement.classList.remove("goal");
					cell.type = "obstacle";
				}
				else if(selectedTool === Tools.erase){
					cell.htmlElement.classList.remove("obstacle");
					cell.htmlElement.classList.remove("start");
					cell.htmlElement.classList.remove("goal");
					cell.type = "path";
				}
				else if(selectedTool === Tools.start){
					if (startCell){
						startCell.htmlElement.classList.remove("start");
						startCell.type = "path";
					}
					cell.htmlElement.classList.remove("path");
					cell.htmlElement.classList.remove("obstacle");
					cell.htmlElement.classList.remove("goal");

					cell.type = "start";
					startCell = cell;
				}
				else if(selectedTool === Tools.goal){
					if(goalCell){
						goalCell.htmlElement.classList.remove("goal");
						goalCell.type = "path";
					}
					cell.htmlElement.classList.remove("path");
					cell.htmlElement.classList.remove("start");
					cell.htmlElement.classList.remove("obstacle");

					cell.type = "goal";
					goalCell = cell;
				}

				cell.htmlElement.classList.add(selectedTool);
			});

			// Add cell to grid
			grid.appendChild(cellElement);
		}
	}
	grid.style.gridTemplateColumns = `repeat(${width}, 20px)`;
}

function generateRandomObstacles(width, height){
	for (let i=0; i < height; i++){
		for (let j=0; j < width; j++){
			let cell = cells[i][j];

			// Random obstacle generation
			let obstacleProb = Math.floor(Math.random() * 4) + 1;
			if ( i === 0 && j === 0){
				cell.type = "start";
				startCell = cell;
			}
			else if ( i === height - 1 && j === width - 1){
				cell.type = "goal";
				goalCell = cell;
			}
			else if (obstacleProb === 1){
				cell.type = "obstacle";
			} else {
				cell.type = "path";
			}
			cell.htmlElement.classList.add(cell.type);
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

function dynamicObstacle () {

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
			let pathCells = 0;
			
			statusText.textContent = "Shortest Path Found!";
			algorithmStatus.textContent = "Path Found!"; 
			while(temp.parent !== null){
				if(temp.type !== "start" && temp.type !== "goal"){
				temp.htmlElement.classList.add("shortestPath")
				pathCells +=1;
				await sleep(5);
				}
				temp = temp.parent;
			}
			pathLengthText.textContent = pathCells;
			return;
		}
		
		closedSet.push(current);
		openSet.splice(openSet.indexOf(current), 1);
		visitedCellsText.textContent = closedSet.length;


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
	algorithmStatus.textContent = "No Path";
	pathLengthText.textContent = "--";
	
}
