let chart;

function plotGraph() {

  let input = document.getElementById("equation").value.replace(/\s+/g, "");
  let xInput = document.getElementById("xValue").value;
  const graphBox = document.getElementById("graphBox");
  const solutionBox = document.getElementById("solutionBox");

  if (!input) {
    alert("Please enter an equation");
    return;
  }

  let expression;

  // Convert linear equation to y = f(x)
  if (input.includes("=")) {
    const [lhs, rhs] = input.split("=");
    const yTerm = lhs.match(/([+-]?\d*)y/);

    if (!yTerm) {
      alert("Equation must contain y");
      return;
    }

    let b = yTerm[1];
    if (b === "" || b === "+") b = 1;
    else if (b === "-") b = -1;
    else b = Number(b);

    const remaining = lhs.replace(yTerm[0], "");
    expression = `(${rhs}-(${remaining}))/(${b})`;
  } else {
    expression = input;
  }

  // Smooth curve
  let curvePoints = [];
  for (let x = -10; x <= 10; x += 0.1) {
    let y = math.evaluate(expression, { x });
    if (isFinite(y)) curvePoints.push({ x, y });
  }

  // Decide x values for solution
  let xValues = [];
  let steps = `<h3>Solution Steps</h3>`;
  steps += `<p>Equation used: <b>y = ${expression}</b></p>`;

  if (xInput !== "") {
    xValues = [Number(xInput)];
    steps += `<p>Given x = ${xInput}</p>`;
  } else {
    xValues = [0, 2, 4, 6, 8];
    steps += `<p>No x given → Using default values: 0, 2, 4, 6, 8</p>`;
  }

  let highlight = [];

  xValues.forEach(x => {
    let y = math.evaluate(expression, { x });
    highlight.push({ x, y });

    steps += `
      <p>
        Substitute x = ${x}<br>
        y = ${y.toFixed(3)}
      </p>
    `;
  });

  solutionBox.innerHTML = steps;
  solutionBox.style.display = "block";

  if (chart) chart.destroy();
  graphBox.style.display = "block";

  const ctx = document.getElementById("graphCanvas").getContext("2d");

  chart = new Chart(ctx, {
    data: {
      datasets: [
        {
          type: "line",
          data: curvePoints,
          parsing: false,
          borderColor: "#b11226",
          borderWidth: 2,
          tension: 0.35,
          pointRadius: 0
        },
        {
          type: "scatter",
          data: highlight,
          parsing: false,
          backgroundColor: "#8c0f1f",
          pointRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: "linear",
          ticks: {
            stepSize: 1,
            callback: v => Number.isInteger(v) ? v : ""
          }
        }
      }
    }
  });
}
