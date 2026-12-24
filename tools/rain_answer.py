"""Twelve numbers, one answer: the example on the website."""
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
kigali_rain = [76.9, 91.0, 114.2, 154.2, 88.1, 18.6,
               11.4, 31.1, 69.6, 105.7, 112.7, 77.4]

wettest = max(kigali_rain)
position = kigali_rain.index(wettest)
print("Wettest month:", months[position], wettest)

june_to_september = sum(kigali_rain[5:9])
print("June to September:", round(june_to_september, 1))
print("April alone is more:", wettest > june_to_september)
