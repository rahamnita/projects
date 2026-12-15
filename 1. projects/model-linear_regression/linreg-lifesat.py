import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

# Download and prepare the data
data_root = "https://github.com/ageron/data/raw/main/"
lifesat = pd.read_csv(data_root + "lifesat/lifesat.csv")

# read the table
print(lifesat.to_string())

# define x y
X = lifesat[["GDP per capita (USD)"]].values
y = lifesat[["Life satisfaction"]].values

# let min max gdp n lifesat
min_gdp = lifesat["GDP per capita (USD)"].min()
max_gdp = lifesat["GDP per capita (USD)"].max()

min_lifesat = lifesat["Life satisfaction"].min()
max_lifesat = lifesat["Life satisfaction"].max()

print(f"Min GDP: {min_gdp}")
print(f"Max GDP: {max_gdp}")

print(f"Min lifesat: {min_lifesat}")
print(f"Max lifesat: {max_lifesat}")

# Visualize the data
lifesat.plot(kind='scatter', grid=True,
x="GDP per capita (USD)", y="Life satisfaction")

plt.axis([23_500, 62_500, 4, 9])
plt.show()



# plt.axis([min_gdp-3000, max_gdp+3000, min_lifesat-1.5, max_lifesat+1.5])
# plt.show()

ax = lifesat.plot(kind="scatter", grid=True, x="GDP per capita (USD)", y="Life satisfaction", figsize=(10, 6))
plt.axis([23_500, 62_500, 4, 9])

for _, row in lifesat.iterrows():
    ax.annotate(
        row["Country"],
        xy=(row["GDP per capita (USD)"], row["Life satisfaction"]),
        xytext=(5, 3),                # Shift text 5 points right, 3 points up
        textcoords="offset points",
        fontsize=8
    )

    plt.show()

# Select a linear model
model = LinearRegression()

# Train the model
model.fit(X, y)

# print theta0 and theta 1
# y = theta_0 + theta1 * x
# y = lifesat
# x = gdp
theta_0 = model.intercept_[0]
theta_1 = model.coef_[0][0]
# print(f"Intercept (theta_0): {theta_0:.4f}")
# print(f"Slope (theta_1):     {theta_1:.6f}")
equation = f"y = {theta_0:.2f} + {theta_1:.2e}x"
print("Linear Regression Function:", equation)




# print linear regression 
theta_0, theta_1 = model.intercept_[0], model.coef_[0][0]
X_line = np.linspace(23_500, 62_500, 100).reshape(-1, 1)
plt.plot(X_line, model.predict(X_line), "r-", label=f"y = {theta_0:.2f} + {theta_1:.2e}x")

plt.title("Life Satisfaction vs. GDP per Capita")
plt.legend(loc="upper left")
plt.tight_layout()
plt.show()


# Make a prediction for Cyprus
X_new = [[37_655.2]] # Cyprus' GDP per capita in 2020

print(model.predict(X_new)) # output: [[6.30165767]]

# add viz for each country