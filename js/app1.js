function heuristicValue(currentCell, goalCell) {
	return Math.abs(currentCell.row - goalCell.row) +
		   Math.abs(currentCell.column - goalCell.column);
}


function findLowestFCost(openSet) {

	let bestCell = openSet[0];

	for (let i = 1; i < openSet.length; i++) {

		if (openSet[i].fCost < bestCell.fCost) {
			bestCell = openSet[i];
		}
	}

	return bestCell;
}


function aStar(start, goal) {

	// Reset all cells
	for (let i = 0; i < cells.length; i++) {

		for (let j = 0; j < cells[i].length; j++) {

			cells[i][j].gCost = Infinity;
			cells[i][j].hCost = 0;
			cells[i][j].fCost = Infinity;
			cells[i][j].parent = null;
		}
	}

	// Initialize start node
	start.gCost = 0;
	start.hCost = heuristicValue(start, goal);
	start.fCost = start.gCost + start.hCost;

	// A* sets
	let openSet = [start];
	let closedSet = [];

	while (openSet.length > 0) {

		// Pick best node
		let current = findLowestFCost(openSet);

		// Goal reached
		if (current === goal) {
			console.log("Path found!");
			return;
		}

		// Remove current from openSet
		openSet.splice(openSet.indexOf(current), 1);

		// Add current to closedSet
		closedSet.push(current);

		// Get neighbors
		let neighbors = getNeighbors(current);

		// Process neighbors
		for (let neighbor of neighbors) {

			// Skip obstacles
			if (neighbor.type === "obstacle") {
				continue;
			}

			// Skip already processed nodes
			if (closedSet.includes(neighbor)) {
				continue;
			}

			// Calculate temporary g cost
			let tentativeG = current.gCost + 1;

			// Better path found
			if (tentativeG < neighbor.gCost) {

				neighbor.parent = current;
				neighbor.gCost = tentativeG;
				neighbor.hCost = heuristicValue(neighbor, goal);
				neighbor.fCost =
					neighbor.gCost + neighbor.hCost;

				// Add to openSet if not already there
				if (!openSet.includes(neighbor)) {
					openSet.push(neighbor);
				}
			}
		}
	}

	console.log("No path found.");
}