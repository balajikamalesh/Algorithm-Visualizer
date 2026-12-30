async function cocktailSort(delay) {
    let blocks = document.querySelectorAll(".block");

    if(blocks.length > 250)
      delay = delay/8;
  
      // disable menu
      disableMenu();
      startRun("cocktail");
  
      // reset results section
      document.getElementById("result").innerHTML = '';
      let result = document.getElementById("result");
      let res = document.createElement('h3');
  
        // check array is sorted or not
        var arr = [];
        for(i=0;i<blocks.length;i++){
          arr.push(getValue(blocks[i]));
        }
  
        if(isSorted(arr)){
  
            res.innerHTML = 'Array is already Sorted!!!';
            result.appendChild(res);
            
            // enable menu
            enableMenu();
  
        } else {
  
                res.innerHTML = 'Cocktail Sorting Started...';
                result.appendChild(res);
  
                var startTime = performance.now();

                var swapped = true; 
                var start = 0; 
                var end = blocks.length - 1; 
              
                while (swapped) { 
                    swapped = false; 
                    await step("outer");
            
                    for (var i = start; i < end; i++) { 
                        blocks[i].style.backgroundColor = "#FF4949";
                        countComparison();
                        await step("compareForward");
                        if (getValue(blocks[i]) > getValue(blocks[i+1])) { 
                            await new Promise(resolve =>
                                setTimeout(() => {
                                    resolve();
                                }, 0.01*delay)
                            );
                            highlightLine("swapForward");
                            await swap(blocks[i], blocks[i + 1]); 
                            blocks = document.querySelectorAll(".block");
                            swapped = true; 
                        } 
                        blocks[i].style.backgroundColor = "#58B7FF";
                    } 
            
                    await step("check");
                    if (!swapped) 
                        break; 
                    
                    await new Promise(resolve =>
                        setTimeout(() => {
                            resolve();
                        }, 0.01*delay)
                    );
            
                    swapped = false; 
            
                    blocks[end].style.backgroundColor = "#13CE66";
                    --end; 
                    await step("shrinkEnd");
            
                    for (var j = end - 1; j >= start; j--) { 
                        blocks[j].style.backgroundColor = "#FF4949";
                        countComparison();
                        await step("compareBackward");
                        if (getValue(blocks[j]) > getValue(blocks[j+1])) { 
                            await new Promise(resolve =>
                                setTimeout(() => {
                                    resolve();
                                }, 0.01*delay)
                            );
                            highlightLine("swapBackward");
                            await swap(blocks[j], blocks[j + 1]); 
                            blocks = document.querySelectorAll(".block");
                            swapped = true; 
                        } 
                        blocks[j+1].style.backgroundColor = "#58B7FF";
                    } 
            
                    blocks[start].style.backgroundColor = "#13CE66";
                    ++start; 
                    await step("shrinkStart");
                } 
                highlightLine(null);
                blocks.forEach(function(el,index){
                    blocks[blocks.length -1 - index].style.backgroundColor = "#13CE66";
                })

                
                res.innerHTML = res.innerHTML + ` Sorting Complete!!`;
                var endTime = performance.now();
                let time = document.createElement('p');
                time.innerHTML = `Time taken: ${((endTime-startTime)/1000).toFixed(4)} Sec `;
                res.appendChild(time);
  
                // enable menu and remove highlight
                enableMenu();
  
      }
    }
