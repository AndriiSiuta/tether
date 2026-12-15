import React, {useEffect, useState} from 'react';
import {FlatList, Text, View} from 'react-native';
import axios from 'axios';
import {useNavigation} from '@react-navigation/native';

interface OfferDto {
  id: string;
  request_id: string;
  price_minor: number;
  status: string;
}

interface Offer {
  id: string;
  requestId: string;
  priceMinor: number;
  status: string;
}

function statusLabel(status: string) {
  switch (status) {
    case 'open':
      return 'Open';
    case 'held':
      return 'On hold';
    default:
      return 'Closed';
  }
}

export function OffersScreen({route}: any) {
  const navigation = useNavigation<any>();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    axios
      .get(`/requests/${route.params.requestId}/offers`)
      .then(res => {
        const dtos = res.data as OfferDto[];
        setOffers(dtos.map(d => ({id: d.id, requestId: d.request_id, priceMinor: d.price_minor, status: d.status})));
        setIsLoading(false);
      })
      .catch(() => setHasError(true));
  }, []);

  if (isLoading) return <Text>Loading…</Text>;
  if (hasError) return <Text>Something went wrong</Text>;

  return (
    <FlatList
      data={offers}
      keyExtractor={o => o.id}
      renderItem={({item}) => (
        <View>
          <Text onPress={() => navigation.navigate('OfferDetails', {offerId: item.requestId, requestId: item.id})}>
            {(item.priceMinor / 100).toFixed(2)} · {statusLabel(item.status)}
          </Text>
        </View>
      )}
    />
  );
}
