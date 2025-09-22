    document.addEventListener('DOMContentLoaded', () => {
        // ======================= GENETIC ALGORITHM LOGIC =======================
        const gaViz = document.getElementById('ga-visualization');
        const evolveBtn = document.getElementById('evolve-btn');
        const resetGaBtn = document.getElementById('reset-ga-btn');
        const generationCounter = document.getElementById('generation-counter');
        const bestChromosomeInfo = document.getElementById('best-chromosome-info');
        const bestFitnessScore = document.getElementById('best-fitness-score');
        const avgFitnessScore = document.getElementById('avg-fitness-score');
        const evolutionLog = document.getElementById('evolution-log');
        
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
        let population = [];
        let generation = 0;
        let fitnessHistory = { best: [], average: [], generations: [] };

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
                const card = document.createElement('div');
                card.className = `chromosome-card ${isBest ? 'best' : ''}`;
                card.innerHTML = `
                    <h4>Model #${index + 1} ${isBest ? '(Terbaik)' : ''}</h4>
                    <div class="gene"><span>Genre: Aksi</span><span class="weight">${chromo.action}</span></div>
                    <div class="gene"><span>Aktor A</span><span class="weight">${chromo.actorA}</span></div>
                    <div class="gene"><span>Durasi Pendek</span><span class="weight">${chromo.short}</span></div>
                    <hr style="margin: 10px 0; border-color: #444;">
                    <strong>Fitness: ${chromo.fitness}</strong>
                `;
                gaViz.appendChild(card);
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
        
        function evolve() {
            generation++;
            logEvolution(`--- Generasi ${generation} ---`);
            
            const parents = selection();
            const newPopulation = [...parents]; // Keep the best ones

            // Create new children until population is full
            let childCount = 0;
            while (newPopulation.length < POPULATION_SIZE) {
                const parent1 = parents[Math.floor(Math.random() * parents.length)];
                const parent2 = parents[Math.floor(Math.random() * parents.length)];
                
                logEvolution(`[Reproduksi]: Mengawinkan Parent dengan Fitness ${parent1.fitness} dan ${parent2.fitness}.`);
                
                let child = crossover(parent1, parent2);
                child = mutation(child);
                newPopulation.push(child);
                childCount++;
            }

            population = newPopulation;
            generationCounter.textContent = `Generasi: ${generation}`;
            updateGAVisualization();
            
            logEvolution(`Total ${childCount} anak baru lahir. Populasi saat ini: ${population.length} individu.`);
            logEvolution('');
        }

        // --- Initial GA Setup ---
        function initGA() {
            population = [];
            for (let i = 0; i < POPULATION_SIZE; i++) {
                population.push(createChromosome());
            }
            generation = 0;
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
        const cspMessage = document.getElementById('csp-message');
        const searchLog = document.getElementById('search-log');
        
        const ROWS = 6;
        const COLS = 10;
        let seats = [];
        let editMode = false;
        let isSearching = false;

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

        async function animateSearch(row, col, count) {
            // Show testing state
            const testingSeats = [];
            for (let i = 0; i < count; i++) {
                if (col + i < COLS) {
                    testingSeats.push(seats[row][col + i].element);
                }
            }
            
            // Animate testing
            testingSeats.forEach(seat => seat.classList.add('testing'));
            logSearch(`Menguji blok kursi [${row + 1}, ${col + 1}] hingga [${row + 1}, ${Math.min(col + count, COLS)}]...`);
            
            await new Promise(resolve => setTimeout(resolve, 800));
            
            // Check for conflicts
            let hasConflict = false;
            for (let i = 0; i < count; i++) {
                if (col + i >= COLS || seats[row][col + i].occupied) {
                    hasConflict = true;
                    break;
                }
            }
            
            if (hasConflict) {
                // Show conflict
                testingSeats.forEach(seat => {
                    seat.classList.remove('testing');
                    seat.classList.add('conflict');
                });
                
                let conflictReason = '';
                if (col + count > COLS) {
                    conflictReason = 'melampaui batas baris';
                } else {
                    for (let i = 0; i < count; i++) {
                        if (col + i < COLS && seats[row][col + i].occupied) {
                            conflictReason = `kursi [${row + 1}, ${col + i + 1}] terisi`;
                            break;
                        }
                    }
                }
                
                logSearch(`Gagal! Konflik: ${conflictReason}.`);
                logSearch(`Backtracking...`);
                
                await new Promise(resolve => setTimeout(resolve, 500));
                
                // Remove conflict visualization
                testingSeats.forEach(seat => seat.classList.remove('conflict'));
                
                return false;
            } else {
                // Success!
                testingSeats.forEach(seat => {
                    seat.classList.remove('testing');
                    seat.classList.add('selected');
                });
                
                logSearch(`Sukses! Ditemukan ${count} kursi bersebelahan di baris ${row + 1}.`);
                return true;
            }
        }

        async function findContiguousSeatsAnimated(count) {
            clearSearchVisuals();
            isSearching = true;
            updateEditModeVisuals();
            
            logSearch(`Memulai pencarian ${count} kursi bersebelahan...`);
            logSearch(`Menggunakan algoritma backtracking...`);
            
            for (let r = 0; r < ROWS; r++) {
                logSearch(`Memeriksa baris ${r + 1}...`);
                
                for (let c = 0; c <= COLS - count; c++) {
                    const success = await animateSearch(r, c, count);
                    if (success) {
                        cspMessage.textContent = `Solusi ditemukan di baris ${r + 1}!`;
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
            cspMessage.textContent = `Tidak ada ${count} kursi bersebelahan yang tersedia.`;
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