
const battleForm = document.getElementById("battle-form");
const firstPokemonInput = document.getElementById("first-pokemon");
const secondPokemonInput = document.getElementById("second-pokemon");
const messageElement = document.getElementById("message");
const battleCountElement = document.getElementById("battle-count");
const battleLog = document.getElementById("battle-log");
const clearAllButton = document.getElementById("clear-all");

// Display a message to the user
function showMessage(message) {
    messageElement.textContent = message;
}

// Update the battle count
function updateBattleCount() {
    const count = battleLog.children.length;

    battleCountElement.textContent =
        `${count} ${count === 1 ? "battle" : "battles"}`;
}

// Calculate the total stats of a Pokemon
function getTotalStats(pokemon) {
    return pokemon.stats.reduce(
        (total, stat) => total + stat.base_stat,
        0
    );
}

// Create the display for an individual Pokemon
function createPokemonDisplay(pokemon, totalStats, isWinner) {
    const pokemonContainer = document.createElement("div");
    pokemonContainer.classList.add("pokemon");
    
    const sprite = document.createElement("img");
    sprite.classList.add("pokemon-sprite");

    sprite.setAttribute(
        "src",
        pokemon.sprites.front_default || ""
    );

    sprite.setAttribute(
        "alt",
        `${pokemon.name} sprite`
    );
    const details = document.createElement("div");
    details.classList.add("pokemon-details");

    const name = document.createElement("p");
    name.classList.add("pokemon-name");
    name.textContent = pokemon.name;
    if (isWinner) {
        name.style.color = "green";
    }
    const types = document.createElement("p");
    types.classList.add("pokemon-types");

    types.textContent = pokemon.types
        .map(typeInfo => typeInfo.type.name)
        .join(", ");
    const total = document.createElement("p");
    total.classList.add("pokemon-total");

    total.textContent = `Total stats: ${totalStats}`;

    details.appendChild(name);
    details.appendChild(types);
    details.appendChild(total);

    pokemonContainer.appendChild(sprite);
    pokemonContainer.appendChild(details);

    return pokemonContainer;
}

// Create an entire battle card
function createBattleCard(firstPokemon, secondPokemon) {
    const firstTotal = getTotalStats(firstPokemon);
    const secondTotal = getTotalStats(secondPokemon);

    const battleCard = document.createElement("article");
    battleCard.classList.add("battle-card");

    const result = document.createElement("h2");
    result.classList.add("battle-result");

    let firstIsWinner = false;
    let secondIsWinner = false;

    if (firstTotal > secondTotal) {
        result.textContent = `${firstPokemon.name} wins!`;
        firstIsWinner = true;
    } else if (secondTotal > firstTotal) {
        result.textContent = `${secondPokemon.name} wins!`;
        secondIsWinner = true;
    } else {
        result.textContent = "It's a tie!";
    }

    const combatants = document.createElement("div");
    combatants.classList.add("combatants");

    combatants.appendChild(
        createPokemonDisplay(
            firstPokemon,
            firstTotal,
            firstIsWinner
        )
    );

    combatants.appendChild(
        createPokemonDisplay(
            secondPokemon,
            secondTotal,
            secondIsWinner
        )
    );
    const removeRow = document.createElement("div");
    removeRow.classList.add("remove-row");

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.classList.add("remove-button");
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", () => {
        battleCard.remove();
        updateBattleCount();
    });

    removeRow.appendChild(removeButton);

    // Assemble the battle card
    battleCard.appendChild(result);
    battleCard.appendChild(combatants);
    battleCard.appendChild(removeRow);

    return battleCard;
}

battleForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const firstName = firstPokemonInput.value.trim();
    const secondName = secondPokemonInput.value.trim();

    if (firstName === "" || secondName === "") {
        showMessage("Please enter both Pokemon names.");
        return;
    }
    if (firstName.toLowerCase() === secondName.toLowerCase()) {
        showMessage("Please choose two different Pokemon.");
        return;
    }
    firstPokemonInput.value = "";
    secondPokemonInput.value = "";

    showMessage("");

    try {
        // Request the first Pokemon
        const firstResponse = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(firstName.toLowerCase())}`
        );

        const secondResponse = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(secondName.toLowerCase())}`
        );

        if (!firstResponse.ok) {
            showMessage(
                `No Pokemon named ${firstName.toLowerCase()}.`
            );
            return;
        }

        if (!secondResponse.ok) {
            showMessage(
                `No Pokemon named ${secondName.toLowerCase()}.`
            );
            return;
        }

        const firstPokemon = await firstResponse.json();
        const secondPokemon = await secondResponse.json();

        const battleCard = createBattleCard(
            firstPokemon,
            secondPokemon
        );

        battleLog.appendChild(battleCard);

        updateBattleCount();
        showMessage("");

    } catch (error) {
        showMessage("PokeAPI couldn't be reached.");
    }
});

clearAllButton.addEventListener("click", () => {
    battleLog.replaceChildren();

    showMessage("");
    updateBattleCount();
});

updateBattleCount();
