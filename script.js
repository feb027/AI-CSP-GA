    document.addEventListener('DOMContentLoaded', () => {
        // ======================= GENETIC ALGORITHM LOGIC =======================
        const gaViz = document.getElementById('ga-visualization');
        const evolveBtn = document.getElementById('evolve-btn');
        const resetGaBtn = document.getElementById('reset-ga-btn');
        const toggleElitismBtn = document.getElementById('toggle-elitism-btn');
        const generationCounter = document.getElementById('generation-counter');
        const bestChromosomeInfo = document.getElementById('best-chromosome-info');
        const bestFitnessScore = document.getElementById('best-fitness-score');
        const avgFitnessScore = document.getElementById('avg-fitness-score');
        const evolutionLog = document.getElementById('evolution-log');
        const evolutionVisualization = document.getElementById('evolution-visualization');
        const evolutionDetails = document.getElementById('evolution-details');
        
        // Parameter controls
        const mutationRateSlider = document.getElementById('mutation-rate');
        const mutationRateValue = document.getElementById('mutation-rate-value');
        const populationSizeSelect = document.getElementById('population-size');
        const targetActionSlider = document.getElementById('target-action');
        const targetActionValue = document.getElementById('target-action-value');
        const targetActorSlider = document.getElementById('target-actor');
        const targetActorValue = document.getElementById('target-actor-value');
        const targetShortSlider = document.getElementById('target-short');
        const targetShortValue = document.getElementById('target-short-value');
        
        // Fitness chart
        const fitnessChart = document.getElementById('fitness-chart');
        const ctx = fitnessChart.getContext('2d');
        
        let TARGET_CHROMOSOME = { action: 0.9, actorA: 0.8, short: 0.2 };
        let POPULATION_SIZE = 4;
        let MUTATION_RATE = 0.1;
        let ELITISM_ENABLED = false;
        let population = [];
        let generation = 0;
        let fitnessHistory = { best: [], average: [], generations: [] };
        let eliteIndividuals = [];

        // --- GA Parameter Event Listeners ---
        mutationRateSlider.addEventListener('input', (e) => {
            MUTATION_RATE = parseInt(e.target.value) / 100;
            mutationRateValue.textContent = e.target.value + '%';
        });
        
        populationSizeSelect.addEventListener('change', (e) => {
            POPULATION_SIZE = parseInt(e.target.value);
            initGA(); // Reinitialize with new population size
        });
        
        targetActionSlider.addEventListener('input', (e) => {
            TARGET_CHROMOSOME.action = parseInt(e.target.value) / 100;
            targetActionValue.textContent = (parseInt(e.target.value) / 100).toFixed(2);
            updateGAVisualization(); // Update fitness calculations
        });
        
        targetActorSlider.addEventListener('input', (e) => {
            TARGET_CHROMOSOME.actorA = parseInt(e.target.value) / 100;
            targetActorValue.textContent = (parseInt(e.target.value) / 100).toFixed(2);
            updateGAVisualization();
        });
        
        targetShortSlider.addEventListener('input', (e) => {
            TARGET_CHROMOSOME.short = parseInt(e.target.value) / 100;
            targetShortValue.textContent = (parseInt(e.target.value) / 100).toFixed(2);
            updateGAVisualization();
        });

        toggleElitismBtn.addEventListener('click', () => {
            ELITISM_ENABLED = !ELITISM_ENABLED;
            toggleElitismBtn.textContent = `Elitisme: ${ELITISM_ENABLED ? 'ON' : 'OFF'}`;
            toggleElitismBtn.classList.toggle('active', ELITISM_ENABLED);
            logEvolution(`Elitisme ${ELITISM_ENABLED ? 'diaktifkan' : 'dinonaktifkan'}.`);
            if (!ELITISM_ENABLED) {
                eliteIndividuals = [];
                updateGAVisualization();
            }
        });

        // --- GA Helper Functions ---
        function logEvolution(message) {
            const timestamp = new Date().toLocaleTimeString();
            evolutionLog.innerHTML += `[${timestamp}] ${message}<br>`;
            evolutionLog.scrollTop = evolutionLog.scrollHeight;
        }
        
        function drawFitnessChart() {
            ctx.clearRect(0, 0, fitnessChart.width, fitnessChart.height);
            
            if (fitnessHistory.generations.length === 0) return;
            
            const padding = 40;
            const chartWidth = fitnessChart.width - 2 * padding;
            const chartHeight = fitnessChart.height - 2 * padding;
            
            // Draw axes
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(padding, padding);
            ctx.lineTo(padding, fitnessChart.height - padding);
            ctx.lineTo(fitnessChart.width - padding, fitnessChart.height - padding);
            ctx.stroke();
            
            // Labels
            ctx.fillStyle = '#000';
            ctx.font = '12px Arial';
            ctx.fillText('Generasi', fitnessChart.width / 2 - 30, fitnessChart.height - 10);
            ctx.save();
            ctx.translate(15, fitnessChart.height / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.fillText('Fitness', -30, 0);
            ctx.restore();
            
            if (fitnessHistory.best.length < 2) return;
            
            const maxFitness = Math.max(...fitnessHistory.best, ...fitnessHistory.average);
            const minFitness = Math.min(...fitnessHistory.best, ...fitnessHistory.average);
            const fitnessRange = maxFitness - minFitness || 1;
            
            // Draw best fitness line (red)
            ctx.strokeStyle = '#e74c3c';
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let i = 0; i < fitnessHistory.best.length; i++) {
                const x = padding + (i / (fitnessHistory.best.length - 1)) * chartWidth;
                const y = fitnessChart.height - padding - ((fitnessHistory.best[i] - minFitness) / fitnessRange) * chartHeight;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            
            // Draw average fitness line (blue)
            ctx.strokeStyle = '#3498db';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i < fitnessHistory.average.length; i++) {
                const x = padding + (i / (fitnessHistory.average.length - 1)) * chartWidth;
                const y = fitnessChart.height - padding - ((fitnessHistory.average[i] - minFitness) / fitnessRange) * chartHeight;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            
            // Legend
            ctx.fillStyle = '#e74c3c';
            ctx.fillRect(fitnessChart.width - 150, 20, 15, 15);
            ctx.fillStyle = '#000';
            ctx.fillText('Fitness Terbaik', fitnessChart.width - 130, 32);
            
            ctx.fillStyle = '#3498db';
            ctx.fillRect(fitnessChart.width - 150, 40, 15, 15);
            ctx.fillStyle = '#000';
            ctx.fillText('Fitness Rata-rata', fitnessChart.width - 130, 52);
        }
        function createChromosome() {
            return {
                action: Math.random().toFixed(2),
                actorA: Math.random().toFixed(2),
                short: Math.random().toFixed(2),
            };
        }

        function calculateFitness(chromosome) {
            // Fitness is the inverse of the distance to the target. Closer is better.
            const diffAction = Math.abs(TARGET_CHROMOSOME.action - chromosome.action);
            const diffActorA = Math.abs(TARGET_CHROMOSOME.actorA - chromosome.actorA);
            const diffShort = Math.abs(TARGET_CHROMOSOME.short - chromosome.short);
            const totalDifference = diffAction + diffActorA + diffShort;
            return (1 / (totalDifference + 0.001)).toFixed(2); // Add small value to avoid division by zero
        }

        function selection() {
            // Sort by fitness (descending) and select the top 50%
            population.sort((a, b) => b.fitness - a.fitness);
            const selected = population.slice(0, Math.ceil(POPULATION_SIZE / 2));
            
            logEvolution(`[Seleksi]: ${selected.length} model terbaik terpilih sebagai induk.`);
            selected.forEach((chromo, idx) => {
                logEvolution(`  Model #${idx + 1}: Fitness ${chromo.fitness} (Aksi: ${chromo.action}, Aktor A: ${chromo.actorA}, Pendek: ${chromo.short})`);
            });
            
            return selected;
        }

        function crossover(parent1, parent2) {
            const child = {};
            const keys = Object.keys(parent1).filter(k => k !== 'fitness');
            const crossoverPoint = Math.floor(Math.random() * keys.length);
            
            keys.forEach((key, idx) => {
                // Use crossover point to determine which parent to inherit from
                child[key] = idx <= crossoverPoint ? parent1[key] : parent2[key];
            });
            
            logEvolution(`[Crossover]: Anak diciptakan dari ${crossoverPoint + 1} gen Parent 1 dan ${keys.length - crossoverPoint - 1} gen Parent 2.`);
            return child;
        }

        function mutation(chromosome) {
            const mutated = { ...chromosome };
            const keys = Object.keys(mutated).filter(k => k !== 'fitness');
            let mutationOccurred = false;
            
            keys.forEach(key => {
                if (Math.random() < MUTATION_RATE) {
                    const oldValue = mutated[key];
                    // Tweak the weight by a small random amount
                    mutated[key] = (parseFloat(mutated[key]) + (Math.random() - 0.5) * 0.2).toFixed(2);
                    if (mutated[key] < 0) mutated[key] = '0.00';
                    if (mutated[key] > 1) mutated[key] = '1.00';
                    
                    logEvolution(`[Mutasi]: Gen '${key}' berubah dari ${oldValue} menjadi ${mutated[key]}.`);
                    mutationOccurred = true;
                }
            });
            
            if (!mutationOccurred) {
                logEvolution(`[Mutasi]: Tidak ada mutasi pada individu ini.`);
            }
            
            return mutated;
        }

        function updateGAVisualization() {
            gaViz.innerHTML = '';
            let bestFitness = -1;
            let bestChromosome = null;
            let totalFitness = 0;

            population.forEach((chromo, index) => {
                chromo.fitness = calculateFitness(chromo);
                totalFitness += parseFloat(chromo.fitness);
                if (chromo.fitness > bestFitness) {
                    bestFitness = chromo.fitness;
                    bestChromosome = chromo;
                }
            });
            
            const avgFitness = (totalFitness / population.length).toFixed(2);
            population.sort((a, b) => b.fitness - a.fitness);

            population.forEach((chromo, index) => {
                const isBest = chromo === bestChromosome;
                const isElite = eliteIndividuals.some(elite => 
                    elite.action === chromo.action && elite.actorA === chromo.actorA && elite.short === chromo.short
                );
                
                const card = document.createElement('div');
                card.className = `chromosome-card ${isBest ? 'best' : ''} ${isElite ? 'elite-protected' : ''}`;
                card.innerHTML = `
                    <h4>Model #${index + 1} ${isBest ? '(Terbaik)' : ''} ${isElite ? '(Elite)' : ''}</h4>
                    <div class="gene"><span>Genre: Aksi</span><span class="weight">${chromo.action}</span></div>
                    <div class="gene"><span>Aktor A</span><span class="weight">${chromo.actorA}</span></div>
                    <div class="gene"><span>Durasi Pendek</span><span class="weight">${chromo.short}</span></div>
                    <hr style="margin: 10px 0; border-color: #444;">
                    <strong>Fitness: ${chromo.fitness}</strong>
                    ${ELITISM_ENABLED ? `<button class="elite-btn ${isElite ? 'active' : ''}" data-index="${index}">${isElite ? 'Buka Kunci' : 'Kunci Elite'}</button>` : ''}
                `;
                gaViz.appendChild(card);
                
                // Add click listener for elite button
                if (ELITISM_ENABLED) {
                    const eliteBtn = card.querySelector('.elite-btn');
                    eliteBtn.addEventListener('click', () => toggleEliteStatus(chromo, index));
                }
            });
            
            bestChromosomeInfo.textContent = `Aksi: ${bestChromosome.action}, Aktor A: ${bestChromosome.actorA}, Pendek: ${bestChromosome.short}`;
            bestFitnessScore.textContent = bestFitness;
            avgFitnessScore.textContent = avgFitness;
            
            // Update fitness history and chart
            if (generation > 0) {
                fitnessHistory.best.push(parseFloat(bestFitness));
                fitnessHistory.average.push(parseFloat(avgFitness));
                fitnessHistory.generations.push(generation);
                drawFitnessChart();
            }
        }

        function toggleEliteStatus(chromosome, index) {
            const chromoKey = `${chromosome.action}-${chromosome.actorA}-${chromosome.short}`;
            const eliteIndex = eliteIndividuals.findIndex(elite => 
                `${elite.action}-${elite.actorA}-${elite.short}` === chromoKey
            );
            
            if (eliteIndex !== -1) {
                eliteIndividuals.splice(eliteIndex, 1);
                logEvolution(`Model #${index + 1} tidak lagi dilindungi sebagai elite.`);
            } else {
                eliteIndividuals.push({...chromosome});
                logEvolution(`Model #${index + 1} sekarang dilindungi sebagai elite dengan fitness ${chromosome.fitness}.`);
            }
            
            updateGAVisualization();
        }
        
        async function evolve() {
            if (evolveBtn.disabled) return;
            
            evolveBtn.disabled = true;
            evolveBtn.textContent = 'Sedang Berevolusi...';
            evolutionVisualization.style.display = 'block';
            
            generation++;
            logEvolution(`--- Generasi ${generation} ---`);
            
            // Step 1: Selection with animation
            evolutionDetails.innerHTML = '<h5>Tahap 1: Seleksi Induk</h5><p>Memilih individu terbaik sebagai induk...</p>';
            await animateSelection();
            
            // Step 2: Preserve elites
            const preservedElites = [];
            if (ELITISM_ENABLED && eliteIndividuals.length > 0) {
                eliteIndividuals.forEach(elite => {
                    const existingIndex = population.findIndex(p => 
                        p.action === elite.action && p.actorA === elite.actorA && p.short === elite.short
                    );
                    if (existingIndex !== -1) {
                        preservedElites.push({...population[existingIndex]});
                    }
                });
                logEvolution(`${preservedElites.length} individu elite dilindungi dari perubahan.`);
            }
            
            const parents = selection();
            
            // Step 3: Crossover and Mutation with animation
            evolutionDetails.innerHTML = '<h5>Tahap 2: Crossover dan Mutasi</h5><p>Menghasilkan keturunan baru...</p>';
            const newPopulation = [...preservedElites, ...parents.slice(0, Math.max(1, Math.ceil(POPULATION_SIZE / 4)))];
            
            let childCount = 0;
            while (newPopulation.length < POPULATION_SIZE) {
                const parent1 = parents[Math.floor(Math.random() * parents.length)];
                const parent2 = parents[Math.floor(Math.random() * parents.length)];
                
                await animateCrossover(parent1, parent2, childCount);
                
                let child = crossover(parent1, parent2);
                const mutatedChild = await animateMutation(child);
                newPopulation.push(mutatedChild);
                childCount++;
                
                await new Promise(resolve => setTimeout(resolve, 500));
            }

            population = newPopulation;
            generationCounter.textContent = `Generasi: ${generation}`;
            
            // Step 4: Update visualization
            evolutionDetails.innerHTML = '<h5>Tahap 3: Evaluasi Fitness</h5><p>Menghitung fitness generasi baru...</p>';
            await new Promise(resolve => setTimeout(resolve, 800));
            
            updateGAVisualization();
            
            logEvolution(`Total ${childCount} anak baru lahir. Populasi saat ini: ${population.length} individu.`);
            logEvolution('');
            
            evolutionVisualization.style.display = 'none';
            evolveBtn.disabled = false;
            evolveBtn.textContent = 'Evolusikan 1 Generasi';
        }

        async function animateSelection() {
            const cards = document.querySelectorAll('.chromosome-card');
            
            // First, dim all cards
            cards.forEach(card => card.classList.add('parent-dimmed'));
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Then highlight the best ones
            const topHalf = Math.ceil(cards.length / 2);
            for (let i = 0; i < topHalf; i++) {
                cards[i].classList.remove('parent-dimmed');
                cards[i].classList.add('parent-selected');
                await new Promise(resolve => setTimeout(resolve, 200));
            }
            
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Remove animation classes
            cards.forEach(card => {
                card.classList.remove('parent-selected', 'parent-dimmed');
            });
        }

        async function animateCrossover(parent1, parent2, childIndex) {
            logEvolution(`[Reproduksi]: Mengawinkan Parent dengan Fitness ${parent1.fitness} dan ${parent2.fitness}.`);
            
            const crossoverViz = document.createElement('div');
            crossoverViz.className = 'crossover-visualization';
            crossoverViz.innerHTML = `
                <div class="parent-display selected">
                    <h5>Induk 1 (Fitness: ${parent1.fitness})</h5>
                    <div class="gene">Aksi: ${parent1.action}</div>
                    <div class="gene">Aktor A: ${parent1.actorA}</div>
                    <div class="gene">Pendek: ${parent1.short}</div>
                </div>
                <div class="gene-flow-arrow">→</div>
                <div class="child-display child-creating">
                    <h5>Anak #${childIndex + 1}</h5>
                    <div class="gene" id="child-action">Aksi: ?</div>
                    <div class="gene" id="child-actor">Aktor A: ?</div>
                    <div class="gene" id="child-short">Pendek: ?</div>
                </div>
                <div class="gene-flow-arrow">←</div>
                <div class="parent-display selected">
                    <h5>Induk 2 (Fitness: ${parent2.fitness})</h5>
                    <div class="gene">Aksi: ${parent2.action}</div>
                    <div class="gene">Aktor A: ${parent2.actorA}</div>
                    <div class="gene">Pendek: ${parent2.short}</div>
                </div>
            `;
            
            evolutionDetails.appendChild(crossoverViz);
            
            // Animate gene transfer
            const keys = ['action', 'actorA', 'short'];
            const crossoverPoint = Math.floor(Math.random() * keys.length);
            
            for (let i = 0; i < keys.length; i++) {
                const key = keys[i];
                const geneElement = document.getElementById(`child-${key === 'actorA' ? 'actor' : key}`);
                const value = i <= crossoverPoint ? parent1[key] : parent2[key];
                
                geneElement.classList.add('gene-transferring');
                await new Promise(resolve => setTimeout(resolve, 300));
                
                geneElement.textContent = key === 'actorA' ? `Aktor A: ${value}` : 
                                         key === 'action' ? `Aksi: ${value}` : `Pendek: ${value}`;
                geneElement.classList.remove('gene-transferring');
                
                await new Promise(resolve => setTimeout(resolve, 200));
            }
            
            await new Promise(resolve => setTimeout(resolve, 500));
            evolutionDetails.removeChild(crossoverViz);
        }

        async function animateMutation(chromosome) {
            const mutated = { ...chromosome };
            const keys = Object.keys(mutated).filter(k => k !== 'fitness');
            let mutationOccurred = false;
            
            for (const key of keys) {
                if (Math.random() < MUTATION_RATE) {
                    const oldValue = mutated[key];
                    mutated[key] = (parseFloat(mutated[key]) + (Math.random() - 0.5) * 0.2).toFixed(2);
                    if (mutated[key] < 0) mutated[key] = '0.00';
                    if (mutated[key] > 1) mutated[key] = '1.00';
                    
                    // Show mutation animation
                    const mutationViz = document.createElement('div');
                    mutationViz.innerHTML = `<span class="gene-mutating">${key}: ${oldValue} → ${mutated[key]}</span>`;
                    evolutionDetails.appendChild(mutationViz);
                    
                    logEvolution(`[Mutasi]: Gen '${key}' berubah dari ${oldValue} menjadi ${mutated[key]}.`);
                    mutationOccurred = true;
                    
                    await new Promise(resolve => setTimeout(resolve, 800));
                    evolutionDetails.removeChild(mutationViz);
                }
            }
            
            if (!mutationOccurred) {
                logEvolution(`[Mutasi]: Tidak ada mutasi pada individu ini.`);
            }
            
            return mutated;
        }

        // --- Initial GA Setup ---
        function initGA() {
            population = [];
            for (let i = 0; i < POPULATION_SIZE; i++) {
                population.push(createChromosome());
            }
            generation = 0;
            eliteIndividuals = [];
            fitnessHistory = { best: [], average: [], generations: [] };
            generationCounter.textContent = `Generasi: 0`;
            evolutionLog.innerHTML = '';
            updateGAVisualization();
            logEvolution('Populasi awal telah dibuat.');
            logEvolution(`Target: Aksi=${TARGET_CHROMOSOME.action}, Aktor A=${TARGET_CHROMOSOME.actorA}, Film Pendek=${TARGET_CHROMOSOME.short}`);
            logEvolution('');
        }

        evolveBtn.addEventListener('click', evolve);
        resetGaBtn.addEventListener('click', initGA);
        initGA();

        // ======================= CSP LOGIC =======================
        const seatMap = document.getElementById('seat-map');
        const findSeatsBtn = document.getElementById('find-seats-btn');
        const resetSeatsBtn = document.getElementById('reset-seats-btn');
        const toggleEditBtn = document.getElementById('toggle-edit-mode');
        const seatCountInput = document.getElementById('seat-count');
        const constraintTypeSelect = document.getElementById('constraint-type');
        const animationSpeedSlider = document.getElementById('animation-speed');
        const speedLabel = document.getElementById('speed-label');
        const cspMessage = document.getElementById('csp-message');
        const searchLog = document.getElementById('search-log');
        
        const ROWS = 6;
        const COLS = 10;
        let seats = [];
        let editMode = false;
        let isSearching = false;
        let animationDelay = 800; // Default animation speed

        // Animation speed control
        animationSpeedSlider.addEventListener('input', (e) => {
            const speedValue = parseInt(e.target.value);
            const speedLabels = ['Sangat Lambat', 'Lambat', 'Normal', 'Cepat', 'Sangat Cepat'];
            const delays = [1500, 1000, 800, 400, 200];
            
            speedLabel.textContent = speedLabels[speedValue - 1];
            animationDelay = delays[speedValue - 1];
        });

        // --- CSP Helper Functions ---
        function logSearch(message) {
            const timestamp = new Date().toLocaleTimeString();
            searchLog.innerHTML += `[${timestamp}] ${message}<br>`;
            searchLog.scrollTop = searchLog.scrollHeight;
        }

        function generateSeats() {
            seatMap.innerHTML = '';
            seats = [];
            for (let r = 0; r < ROWS; r++) {
                const row = [];
                for (let c = 0; c < COLS; c++) {
                    const seat = document.createElement('div');
                    seat.classList.add('seat');
                    const isOccupied = Math.random() < 0.2; // 20% chance of being occupied
                    seat.classList.add(isOccupied ? 'occupied' : 'available');
                    seat.dataset.row = r;
                    seat.dataset.col = c;
                    
                    // Add click listener for edit mode
                    seat.addEventListener('click', () => {
                        if (editMode && !isSearching) {
                            toggleSeatOccupancy(r, c);
                        }
                    });
                    
                    seatMap.appendChild(seat);
                    row.push({ element: seat, occupied: isOccupied });
                }
                seats.push(row);
            }
            updateEditModeVisuals();
        }

        function toggleSeatOccupancy(row, col) {
            const seat = seats[row][col];
            seat.occupied = !seat.occupied;
            seat.element.classList.toggle('occupied');
            seat.element.classList.toggle('available');
            logSearch(`Kursi [${row + 1}, ${col + 1}] diubah menjadi ${seat.occupied ? 'terisi' : 'kosong'}.`);
        }

        function updateEditModeVisuals() {
            seats.forEach(row => {
                row.forEach(seat => {
                    if (editMode && !isSearching) {
                        seat.element.classList.add('clickable');
                    } else {
                        seat.element.classList.remove('clickable');
                    }
                });
            });
        }
        
        function clearSearchVisuals() {
            document.querySelectorAll('.seat').forEach(s => {
                s.classList.remove('selected', 'testing', 'conflict');
            });
        }

        async function animateSearch(row, col, count, constraintType = 'adjacent') {
            // Show testing state
            const testingSeats = [];
            let positions = [];
            
            // Calculate positions based on constraint type
            switch (constraintType) {
                case 'adjacent':
                    for (let i = 0; i < count; i++) {
                        if (col + i < COLS) {
                            positions.push({row, col: col + i});
                        }
                    }
                    break;
                    
                case 'social-distancing':
                    for (let i = 0; i < count; i++) {
                        const distancedCol = col + (i * 2); // Every other seat
                        if (distancedCol < COLS) {
                            positions.push({row, col: distancedCol});
                        }
                    }
                    break;
                    
                case 'couples':
                    // For couples, create pairs (2 adjacent seats each)
                    const pairs = Math.ceil(count / 2);
                    for (let pair = 0; pair < pairs; pair++) {
                        for (let seat = 0; seat < 2 && (pair * 2 + seat) < count; seat++) {
                            const coupleCol = col + (pair * 3) + seat; // Leave 1 seat between couples
                            if (coupleCol < COLS) {
                                positions.push({row, col: coupleCol});
                            }
                        }
                    }
                    break;
            }
            
            // Get seat elements for testing
            positions.forEach(pos => {
                if (seats[pos.row] && seats[pos.row][pos.col]) {
                    testingSeats.push(seats[pos.row][pos.col].element);
                }
            });
            
            // Animate testing
            testingSeats.forEach(seat => seat.classList.add('testing'));
            
            const constraintNames = {
                'adjacent': 'bersebelahan',
                'social-distancing': 'social distancing',
                'couples': 'pasangan'
            };
            
            logSearch(`Menguji ${count} kursi ${constraintNames[constraintType]} mulai dari [${row + 1}, ${col + 1}]...`);
            
            await new Promise(resolve => setTimeout(resolve, animationDelay));
            
            // Check for conflicts
            let hasConflict = false;
            let conflictReason = '';
            
            for (const pos of positions) {
                if (pos.col >= COLS) {
                    hasConflict = true;
                    conflictReason = 'melampaui batas baris';
                    break;
                }
                if (!seats[pos.row] || !seats[pos.row][pos.col] || seats[pos.row][pos.col].occupied) {
                    hasConflict = true;
                    conflictReason = `kursi [${pos.row + 1}, ${pos.col + 1}] terisi`;
                    break;
                }
            }
            
            if (hasConflict) {
                // Show conflict
                testingSeats.forEach(seat => {
                    seat.classList.remove('testing');
                    seat.classList.add('conflict');
                });
                
                logSearch(`Gagal! Konflik: ${conflictReason}.`);
                logSearch(`Backtracking...`);
                
                await new Promise(resolve => setTimeout(resolve, Math.min(animationDelay / 2, 500)));
                
                // Remove conflict visualization
                testingSeats.forEach(seat => seat.classList.remove('conflict'));
                
                return false;
            } else {
                // Success!
                testingSeats.forEach(seat => {
                    seat.classList.remove('testing');
                    seat.classList.add('selected');
                });
                
                logSearch(`Sukses! Ditemukan ${count} kursi ${constraintNames[constraintType]} di baris ${row + 1}.`);
                return true;
            }
        }

        async function findContiguousSeatsAnimated(count) {
            clearSearchVisuals();
            isSearching = true;
            updateEditModeVisuals();
            
            const constraintType = constraintTypeSelect.value;
            const constraintNames = {
                'adjacent': 'bersebelahan',
                'social-distancing': 'dengan jarak social distancing',
                'couples': 'dalam formasi pasangan'
            };
            
            logSearch(`Memulai pencarian ${count} kursi ${constraintNames[constraintType]}...`);
            logSearch(`Menggunakan algoritma backtracking dengan constraint: ${constraintType}...`);
            
            // Calculate required space based on constraint type
            let requiredSpace = count;
            switch (constraintType) {
                case 'social-distancing':
                    requiredSpace = count * 2 - 1; // Each seat needs a gap except the last one
                    break;
                case 'couples':
                    const pairs = Math.ceil(count / 2);
                    requiredSpace = pairs * 3 - 1; // Each couple needs 2 seats + 1 gap, except last couple
                    break;
            }
            
            for (let r = 0; r < ROWS; r++) {
                logSearch(`Memeriksa baris ${r + 1}...`);
                
                const maxStartCol = COLS - requiredSpace + 1;
                for (let c = 0; c < maxStartCol; c++) {
                    const success = await animateSearch(r, c, count, constraintType);
                    if (success) {
                        cspMessage.textContent = `Solusi ditemukan di baris ${r + 1}! (${constraintNames[constraintType]})`;
                        cspMessage.style.color = 'var(--success-color)';
                        isSearching = false;
                        updateEditModeVisuals();
                        return true;
                    }
                }
                
                logSearch(`Baris ${r + 1} selesai diperiksa.`);
            }
            
            // No solution found
            logSearch(`Pencarian selesai. Tidak ada solusi ditemukan.`);
            cspMessage.textContent = `Tidak ada ${count} kursi ${constraintNames[constraintType]} yang tersedia.`;
            cspMessage.style.color = 'var(--primary-color)';
            isSearching = false;
            updateEditModeVisuals();
            return false;
        }

        // --- Event Listeners ---
        findSeatsBtn.addEventListener('click', () => {
            if (isSearching) return;
            const count = parseInt(seatCountInput.value, 10);
            findContiguousSeatsAnimated(count);
        });

        resetSeatsBtn.addEventListener('click', () => {
            if (isSearching) return;
            clearSearchVisuals();
            cspMessage.textContent = '';
            searchLog.innerHTML = '';
            generateSeats();
            logSearch('Kursi telah direset secara acak.');
        });

        toggleEditBtn.addEventListener('click', () => {
            if (isSearching) return;
            editMode = !editMode;
            toggleEditBtn.textContent = `Mode Edit: ${editMode ? 'ON' : 'OFF'}`;
            toggleEditBtn.classList.toggle('active', editMode);
            updateEditModeVisuals();
            
            if (editMode) {
                logSearch('Mode edit diaktifkan. Klik kursi untuk mengubah status.');
            } else {
                logSearch('Mode edit dinonaktifkan.');
            }
        });

        // --- Initial CSP Setup ---
        generateSeats();
        logSearch('Peta kursi bioskop telah dibuat.');
        logSearch('Gunakan tombol "Mode Edit" untuk mengatur kursi secara manual.');
        logSearch('');
    });